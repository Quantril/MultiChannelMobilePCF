import * as React from "react";
import { useState, useMemo, useCallback, useRef } from "react";
import { Callout, DirectionalHint } from "@fluentui/react";
import { ICountryOption } from "../utilities/countryData";

interface ICountryPickerProps {
    selectedCountry: ICountryOption;
    allCountries: ICountryOption[];
    preferredCountries: ICountryOption[];
    onSelect: (country: ICountryOption) => void;
    isDisabled?: boolean;
}

// ─── Flag image component ─────────────────────────────────────────────────────
// Uses flagcdn.com PNGs — renders real flag images on Windows/Mac/mobile.
// Flag emoji characters don't render as flags on Windows (show as "IN", "US" text).

interface IFlagProps {
    code: string;   // ISO 3166-1 alpha-2, e.g. "IN"
    name: string;   // e.g. "India" — used for alt text
    width?: number; // px, default 20
}

const Flag: React.FC<IFlagProps> = ({ code, name, width = 20 }) => {
    const [failed, setFailed] = useState(false);
    const h  = Math.round(width * 0.75);
    const w2 = width * 2;
    const h2 = h * 2;
    const lc = code.toLowerCase();

    if (failed) {
        // Text fallback: styled badge with the 2-letter code
        return (
            <span
                style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width,
                    height: h,
                    backgroundColor: "#deecf9",
                    borderRadius: 2,
                    fontSize: Math.round(width * 0.42),
                    fontWeight: 700,
                    color: "#0078d4",
                    letterSpacing: -0.5,
                    flexShrink: 0,
                }}
            >
                {code.toUpperCase()}
            </span>
        );
    }

    return (
        <img
            src={`https://flagcdn.com/${width}x${h}/${lc}.png`}
            srcSet={`https://flagcdn.com/${w2}x${h2}/${lc}.png 2x`}
            width={width}
            height={h}
            alt={name}
            onError={() => setFailed(true)}
            style={{ display: "block", borderRadius: 2, flexShrink: 0 }}
        />
    );
};

// ─── Main picker ─────────────────────────────────────────────────────────────

export const CountryPicker: React.FC<ICountryPickerProps> = ({
    selectedCountry,
    allCountries,
    preferredCountries,
    onSelect,
    isDisabled = false,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState("");
    const triggerRef = useRef<HTMLButtonElement>(null);
    const searchRef  = useRef<HTMLInputElement>(null);

    const preferredSet = useMemo(
        () => new Set(preferredCountries.map((c) => c.code)),
        [preferredCountries]
    );

    const filteredAll = useMemo(() => {
        if (!search) return allCountries;
        const lower = search.toLowerCase();
        return allCountries.filter(
            (c) =>
                c.name.toLowerCase().includes(lower) ||
                c.callingCode.includes(lower) ||
                c.code.toLowerCase().includes(lower)
        );
    }, [allCountries, search]);

    const filteredPreferred = useMemo(
        () => (!search ? preferredCountries : preferredCountries.filter((c) => filteredAll.some((f) => f.code === c.code))),
        [preferredCountries, filteredAll, search]
    );

    const restCountries = useMemo(
        () => filteredAll.filter((c) => !preferredSet.has(c.code)),
        [filteredAll, preferredSet]
    );

    const handleSelect = useCallback(
        (country: ICountryOption) => {
            onSelect(country);
            setIsOpen(false);
            setSearch("");
        },
        [onSelect]
    );

    const handleOpen = useCallback(() => {
        if (!isDisabled) {
            setIsOpen(true);
            setTimeout(() => searchRef.current?.focus(), 50);
        }
    }, [isDisabled]);

    return (
        <>
            <button
                type="button"
                ref={triggerRef}
                onClick={handleOpen}
                disabled={isDisabled}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-label={`Country: ${selectedCountry.name} ${selectedCountry.callingCode}`}
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    padding: "0 6px",
                    height: 32,
                    minWidth: 48,
                    border: "1px solid #8a8886",
                    borderRight: "none",
                    borderRadius: "2px 0 0 2px",
                    backgroundColor: isDisabled ? "#f3f2f1" : "#f8f8f8",
                    cursor: isDisabled ? "not-allowed" : "pointer",
                    fontFamily: '"Segoe UI", sans-serif',
                    color: "#323130",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                }}
            >
                <Flag code={selectedCountry.code} name={selectedCountry.name} width={22} />
                <span style={{ fontSize: 10, color: "#8a8886" }}>▾</span>
            </button>

            {isOpen && (
                <Callout
                    target={triggerRef}
                    onDismiss={() => { setIsOpen(false); setSearch(""); }}
                    directionalHint={DirectionalHint.bottomLeftEdge}
                    isBeakVisible={false}
                    styles={{ root: { width: 290 } }}
                >
                    <div style={{ padding: 8, display: "flex", flexDirection: "column", gap: 4 }}>
                        <input
                            ref={searchRef}
                            type="text"
                            placeholder="Search country or dial code…"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            aria-label="Search countries"
                            style={{
                                width: "100%",
                                height: 32,
                                padding: "0 8px",
                                border: "1px solid #8a8886",
                                borderRadius: 2,
                                fontSize: 14,
                                fontFamily: '"Segoe UI", sans-serif',
                                outline: "none",
                                boxSizing: "border-box",
                            }}
                        />

                        <div
                            role="listbox"
                            aria-label="Countries"
                            style={{ maxHeight: 260, overflowY: "auto", display: "flex", flexDirection: "column" }}
                        >
                            {filteredPreferred.length > 0 && (
                                <>
                                    {filteredPreferred.map((c) => (
                                        <CountryItem
                                            key={c.code}
                                            country={c}
                                            isSelected={c.code === selectedCountry.code}
                                            onSelect={handleSelect}
                                        />
                                    ))}
                                    {restCountries.length > 0 && (
                                        <div style={{ height: 1, backgroundColor: "#edebe9", margin: "4px 0" }} />
                                    )}
                                </>
                            )}
                            {restCountries.map((c) => (
                                <CountryItem
                                    key={c.code}
                                    country={c}
                                    isSelected={c.code === selectedCountry.code}
                                    onSelect={handleSelect}
                                />
                            ))}
                            {filteredAll.length === 0 && (
                                <div style={{ padding: 12, textAlign: "center", color: "#8a8886", fontSize: 13 }}>
                                    No countries found
                                </div>
                            )}
                        </div>
                    </div>
                </Callout>
            )}
        </>
    );
};

// ─── Country list item ────────────────────────────────────────────────────────

interface ICountryItemProps {
    country: ICountryOption;
    isSelected: boolean;
    onSelect: (c: ICountryOption) => void;
}

const CountryItem: React.FC<ICountryItemProps> = ({ country, isSelected, onSelect }) => (
    <div
        role="option"
        aria-selected={isSelected}
        tabIndex={0}
        onClick={() => onSelect(country)}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onSelect(country)}
        style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "6px 8px",
            borderRadius: 2,
            cursor: "pointer",
            fontSize: 13,
            fontFamily: '"Segoe UI", sans-serif',
            backgroundColor: isSelected ? "#deecf9" : "transparent",
            color: "#323130",
            userSelect: "none",
        }}
        onMouseEnter={(e) => {
            if (!isSelected) (e.currentTarget as HTMLElement).style.backgroundColor = "#f3f2f1";
        }}
        onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.backgroundColor = isSelected ? "#deecf9" : "transparent";
        }}
    >
        <Flag code={country.code} name={country.name} width={20} />
        <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {country.name}
        </span>
        <span style={{ color: "#8a8886", fontSize: 12, flexShrink: 0 }}>{country.callingCode}</span>
    </div>
);
