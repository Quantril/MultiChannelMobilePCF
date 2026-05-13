# MobilePhonePCF

> Enterprise mobile phone field for **Dynamics 365 / Model-Driven Apps** — country flag picker, E.164 validation, and one-tap actions: Call, SMS, WhatsApp, Microsoft Teams, Copy.

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![PCF Version](https://img.shields.io/badge/PCF-1.0.0-brightgreen)
![Platform](https://img.shields.io/badge/Platform-Dynamics%20365%20%7C%20Model--Driven-blueviolet)

---

## Features

| Feature | Detail |
|---|---|
| **Country flag picker** | 250+ countries with flag emoji, search by name / ISO code / dial code |
| **Phone validation** | Powered by `libphonenumber-js` — validates as you type, stores E.164 format |
| **Preferred countries** | Configurable short-list pinned to the top of the picker |
| **Radial action menu** | Tap the **+** FAB to reveal a semicircle of action buttons |
| **Call** | Opens native phone dialer + creates a D365 Phone Call activity |
| **SMS** | Opens native SMS app with number pre-filled |
| **WhatsApp** | Opens WhatsApp (app on mobile, web on desktop) |
| **Microsoft Teams** | PSTN call via Teams deep link |
| **Copy** | Copies E.164 number to clipboard |
| **Click to dial** | In read mode, tap the number to open the dialer directly |
| **Mobile-first** | Viewport-aware radial positioning, `WebkitTapHighlightColor`, `touchAction` |

---

## Screenshots

> **Replace the placeholders below with actual screenshots before publishing.**

| Web — Edit mode | Web — Action menu | Country Selection |
|---|---|---|
| ![alt text](image.png)| ![alt text](image-1.png) | ![alt text](image-2.png) |

---

## Prerequisites

| Requirement | Minimum version |
|---|---|
| Dataverse / Dynamics 365 | Any active environment |
| Browser | Edge, Chrome, Safari, Firefox (latest) |
| PowerApps mobile app | Latest from App Store / Play Store |

No additional licences are required beyond standard Dynamics 365 access.

---

## Installation

### Option A — Import solution ZIP (recommended)

1. Download **`MobilePhonePCF_Managed.zip`** from the [`dist/`](dist/) folder (or from [Releases](../../releases)).

2. Open [make.powerapps.com](https://make.powerapps.com) and select your environment.

3. Go to **Solutions** → **Import solution**.

   ![Solutions > Import](![alt text](image-3.png))

4. Click **Browse** and select `MobilePhonePCF_Managed.zip`.

5. Click **Next** → **Import**.  
   Wait for the import to complete (typically 30–60 seconds).

6. ✅ The solution **Mobile Phone PCF Solution** now appears in your Solutions list.

---

### Option B — Import Unmanaged (dev / customisation environments)

Follow the same steps above but use **`MobilePhonePCF_Unmanaged.zip`** instead.  
Use this only in non-production environments where you intend to modify the control.

---

### Step 2 — Add the control to a form

1. In [make.powerapps.com](https://make.powerapps.com) open **Solutions** → your solution.

2. Select the **table** (e.g. Lead, Contact) → **Forms** → open the form in the editor.

3. Select the **phone / mobile number field** (e.g. `Mobile Phone`, `Business Phone`).

4. In the right panel choose **Components** → **+ Component**.

5. Find **Mobile Phone Control** and click **Add**.

6. Map the **Phone Number** bound property to your field.

7. Configure the input properties (see [Configuration](#configuration) below).

8. Click **Save** → **Publish**.

---

## Configuration

All properties are set in the **Components** panel of the form editor.

| Property | Type | Default | Description |
|---|---|---|---|
| **Phone Number** *(bound)* | SingleLine.Phone | — | The field this control writes to. Required. |
| **Default Country** | Text | `IN` | ISO 3166-1 alpha-2 code shown on first load (e.g. `US`, `GB`, `AE`). |
| **Preferred Countries** | Text | `IN,US,GB,AE,SG,AU,CA` | Comma-separated codes pinned to the top of the country picker. |
| **Allowed Countries** | Text | *(all)* | Comma-separated codes to restrict the picker. Leave blank to allow all. |
| **Enable Call** | Yes/No | Yes | Show the Call button. |
| **Enable SMS** | Yes/No | Yes | Show the SMS button. |
| **Enable WhatsApp** | Yes/No | Yes | Show the WhatsApp button. |
| **Enable Teams** | Yes/No | Yes | Show the Microsoft Teams PSTN call button. |
| **Enable Copy** | Yes/No | Yes | Show the Copy Number button. |
| **Enable Contact Search** | Yes/No | No | Show the Find Contact button (opens Contact quick-create filtered by number). |
| **Popup Radius (px)** | Whole Number | `80` | Radius of the radial action menu in pixels. |
| **Animation Duration (ms)** | Whole Number | `250` | Open/close animation duration in milliseconds. |
| **Icon Size (px)** | Whole Number | `36` | Diameter of each action button in pixels. |
| **Enable Telemetry** | Yes/No | No | Log action button usage to the browser console. |

---

## Uninstallation

### Step 1 — Remove the control from forms

> Do this **before** removing the solution, otherwise the field falls back to a plain text box automatically — no data is lost.

1. In [make.powerapps.com](https://make.powerapps.com) open **Solutions** → your solution.
2. For each form that uses the control: open the form editor → select the field → **Components** → select **Mobile Phone Control** → **Delete component** (the trash icon).
3. Click **Save** → **Publish** the form.
4. Repeat for every table / form that uses the control.

### Step 2 — Delete the solution

1. Go to **Solutions** in the left navigation.
2. Find **Mobile Phone PCF Solution** in the list.
3. Click the **⋯ (More commands)** menu → **Delete**.
4. Confirm deletion.

> **Note:** Deleting a Managed solution removes all its components. If you imported the Unmanaged version, delete the custom control separately under **Solutions** → **Default Solution** → **Custom controls**.

---

## Build from source

### Prerequisites

| Tool | Version |
|---|---|
| Node.js | 18 LTS or later |
| npm | 9 or later |
| Power Platform CLI (`pac`) | Latest |
| PowerShell | 5.1 or later (Windows) |

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/<your-org>/MobilePhonePCF.git
cd MobilePhonePCF

# 2. Install dependencies
npm install

# 3. Build the PCF control
npm run build

# 4. Package solution ZIPs
.\build-solutions.ps1

# Output: dist\MobilePhonePCF_Managed.zip
#         dist\MobilePhonePCF_Unmanaged.zip
```

### Development (hot reload)

```bash
npm start
# Opens https://localhost:8181 with the PCF test harness
```

---

## Action button behaviour

| Button | Mobile (PowerApps app) | Desktop browser |
|---|---|---|
| **Call** | Opens native phone dialer | Opens native dialer (if configured) |
| **SMS** | Opens native SMS app | Opens SMS handler |
| **WhatsApp** | Opens WhatsApp app via `wa.me` universal link | Opens WhatsApp Web in new tab |
| **Teams** | Opens Teams app via `msteams://` deep link | Opens Teams call in new tab |
| **Copy** | Copies E.164 number to clipboard | Copies E.164 number to clipboard |
| **Click number** | Opens phone dialer (read mode) | Opens phone dialer (read mode) |

---

## Technical stack

| Layer | Library / Version |
|---|---|
| Framework | PowerApps Component Framework (PCF) |
| UI | React 16.14 + Fluent UI v8 |
| Phone parsing | libphonenumber-js 1.x |
| Build | pcf-scripts (webpack 5) + TypeScript 5 |
| Solution packaging | PAC CLI `pac solution pack` |

---

## Publisher information

| Field | Value |
|---|---|
| Publisher name | Quantril |
| Publisher prefix | `qtrl` |
| Control namespace | `QtrlPCF` |
| Unique name | `QtrlPCF.MobilePhonePCF` |

---

## Changelog

### 1.0.0 — Initial release
- Country flag picker (250+ countries, preferred list, search)
- E.164 phone validation via libphonenumber-js
- Radial FAB action menu (Call, SMS, WhatsApp, Teams, Copy, Contact Search)
- Mobile-first: viewport-aware radial positioning, portal rendering to escape D365 overflow clipping
- Click-to-dial in read mode
- Managed + Unmanaged solution ZIPs included

---

## License

[MIT](LICENSE) © Quantril
