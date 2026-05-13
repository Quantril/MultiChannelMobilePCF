<#
.SYNOPSIS
    Builds the MobilePhonePCF control and packages it into
    Managed and Unmanaged Dataverse solution ZIP files.

.PARAMETER SkipPcfBuild
    Skip 'npm run build' if the PCF was already built.

.PARAMETER UnmanagedOnly
    Package only the Unmanaged solution.

.PARAMETER ManagedOnly
    Package only the Managed solution.

.EXAMPLE
    .\build-solutions.ps1
    .\build-solutions.ps1 -SkipPcfBuild
    .\build-solutions.ps1 -ManagedOnly
#>
param(
    [switch]$SkipPcfBuild,
    [switch]$UnmanagedOnly,
    [switch]$ManagedOnly
)

$ErrorActionPreference = "Stop"
$ScriptRoot = $PSScriptRoot

$ControlId   = "QtrlPCF.MobilePhonePCF"
$SolutionSrc = Join-Path $ScriptRoot "MobilePhonePCFSolution\src"
$DistDir     = Join-Path $ScriptRoot "dist"

function Write-Step { param([string]$m) Write-Host "[BUILD]  $m" -ForegroundColor Cyan }
function Write-OK   { param([string]$m) Write-Host "[OK]     $m" -ForegroundColor Green }
function Write-Warn { param([string]$m) Write-Host "[WARN]   $m" -ForegroundColor Yellow }
function Write-Fail { param([string]$m) Write-Host "[FAIL]   $m" -ForegroundColor Red }
function Write-Info { param([string]$m) Write-Host "[INFO]   $m" -ForegroundColor White }

try {
    Write-Info "==========================================="
    Write-Info " MobilePhonePCF - Solution Build Script"
    Write-Info "==========================================="

    # -- 1. Build PCF (npm) -------------------------------------------------------
    if (-not $SkipPcfBuild) {
        Write-Step "Building PCF control (npm run build)..."
        Push-Location $ScriptRoot
        npm run build
        if ($LASTEXITCODE -ne 0) { Write-Fail "npm build failed"; exit 1 }
        Pop-Location
        Write-OK "PCF control built"
    } else {
        Write-Warn "Skipping PCF build (-SkipPcfBuild)"
    }

    # -- 2. Verify build artefacts ------------------------------------------------
    $pcfOutDir   = Join-Path $ScriptRoot "out\controls\MobilePhonePCF"
    $bundleSrc   = Join-Path $pcfOutDir "bundle.js"
    $manifestSrc = Join-Path $pcfOutDir "ControlManifest.xml"

    foreach ($f in @($bundleSrc, $manifestSrc)) {
        if (-not (Test-Path $f)) {
            Write-Fail "Required artefact not found: $f"
            Write-Fail "Run without -SkipPcfBuild or execute 'npm run build' first."
            exit 1
        }
    }
    Write-OK "PCF artefacts verified"

    # -- 3. Populate Controls folder (loose files - required by pac solution pack) -
    #   pac solution pack reads Controls/<Namespace.Name>/bundle.js + ControlManifest.xml
    #   It does NOT support a ZIP-inside-ZIP structure.

    $controlsDir = Join-Path $SolutionSrc "Controls\$ControlId"

    Write-Step "Copying PCF artefacts to Controls folder..."
    if (Test-Path $controlsDir) { Remove-Item $controlsDir -Recurse -Force }
    New-Item -ItemType Directory -Force -Path $controlsDir | Out-Null

    Copy-Item $bundleSrc   (Join-Path $controlsDir "bundle.js")          -Force
    Copy-Item $manifestSrc (Join-Path $controlsDir "ControlManifest.xml") -Force

    $kb = [math]::Round((Get-Item (Join-Path $controlsDir "bundle.js")).Length / 1KB, 1)
    Write-OK "Controls folder populated (bundle.js $kb KB)"

    # -- 4. Ensure dist folder ----------------------------------------------------
    if (-not (Test-Path $DistDir)) { New-Item -ItemType Directory -Force -Path $DistDir | Out-Null }

    # -- 5. Pack solutions --------------------------------------------------------
    Push-Location (Join-Path $ScriptRoot "MobilePhonePCFSolution")
    try {
        if (-not $ManagedOnly) {
            Write-Step "Packing Unmanaged solution..."
            $unmanagedZip = Join-Path $DistDir "MobilePhonePCF_Unmanaged.zip"
            if (Test-Path $unmanagedZip) { Remove-Item $unmanagedZip -Force }

            pac solution pack `
                --zipfile     $unmanagedZip `
                --folder      src `
                --packagetype Unmanaged `
                --allowDelete true

            if ($LASTEXITCODE -ne 0) { Write-Fail "Unmanaged pack failed"; exit 1 }
            $kb = [math]::Round((Get-Item $unmanagedZip).Length / 1KB, 1)
            Write-OK "Unmanaged: dist\MobilePhonePCF_Unmanaged.zip ($kb KB)"
        }

        if (-not $UnmanagedOnly) {
            Write-Step "Packing Managed solution..."
            $managedZip = Join-Path $DistDir "MobilePhonePCF_Managed.zip"
            if (Test-Path $managedZip) { Remove-Item $managedZip -Force }

            pac solution pack `
                --zipfile     $managedZip `
                --folder      src `
                --packagetype Managed `
                --allowDelete true

            if ($LASTEXITCODE -ne 0) { Write-Fail "Managed pack failed"; exit 1 }
            $kb = [math]::Round((Get-Item $managedZip).Length / 1KB, 1)
            Write-OK "Managed:   dist\MobilePhonePCF_Managed.zip ($kb KB)"
        }
    }
    finally {
        Pop-Location
    }

    # -- 6. Summary ---------------------------------------------------------------
    Write-Info ""
    Write-Info "==========================================="
    Write-OK   "Complete! Solution ZIPs in: dist\"
    Write-Info "==========================================="

    Get-ChildItem $DistDir -Filter "MobilePhonePCF_*.zip" | ForEach-Object {
        $kb = [math]::Round($_.Length / 1KB, 1)
        Write-Host "  $($_.Name)  ($kb KB)" -ForegroundColor Yellow
    }

    Write-Info ""
    Write-Info "Import into Dataverse:"
    Write-Info "  make.powerapps.com > Solutions > Import solution"
    Write-Info "  Dev/Test   -> MobilePhonePCF_Unmanaged.zip"
    Write-Info "  Production -> MobilePhonePCF_Managed.zip"
    Write-Info ""
    Write-Info "Or via PAC CLI:"
    Write-Info "  pac auth create --url https://<org>.crm.dynamics.com"
    Write-Info "  pac solution import --path dist\MobilePhonePCF_Managed.zip"

} catch {
    Write-Fail "Build failed: $($_.Exception.Message)"
    exit 1
}
