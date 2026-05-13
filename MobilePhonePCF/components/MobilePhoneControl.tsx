/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from "react";
import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import { initializeIcons } from "@fluentui/react/lib/Icons";
import { CountryPicker } from "./CountryPicker";
import { PhoneInput } from "./PhoneInput";
import { ActionMenu } from "./ActionMenu";
import { ToastNotification } from "./ToastNotification";
import { ValidationMessage } from "./ValidationMessage";
import { usePhoneValidation } from "../hooks/usePhoneValidation";
import { useCountryDetection } from "../hooks/useCountryDetection";
import {
    filterCountries,
    getCountryByCode,
    ALL_COUNTRIES,
    ICountryOption,
} from "../utilities/countryData";
import { parsePhone } from "../utilities/phoneUtils";
import { TelemetryService } from "../utilities/telemetry";
import {
    handleCall,
    handleSMS,
    handleWhatsApp,
    handleTeams,
    handleCopy,
    handleContactSearch,
} from "../utilities/actionHandlers";
import { CountryCode } from "libphonenumber-js";

// Initialize Fluent UI icons once
initializeIcons();

export interface IMobilePhoneControlProps {
    phoneNumber: string;
    isDisabled: boolean;
    isMasked: boolean;

    defaultCountry: string;
    preferredCountries: string[];
    allowedCountries: string[];

    enableCall: boolean;
    enableSMS: boolean;
    enableWhatsApp: boolean;
    enableTeams: boolean;
    enableCopy: boolean;
    enableContactSearch: boolean;

    popupRadius: number;
    animationDuration: number;
    iconSize: number;
    enableTelemetry: boolean;

    xrmContext: ComponentFramework.Context<any>;
    onChange: (e164: string) => void;
}

export const MobilePhoneControl: React.FC<IMobilePhoneControlProps> = (props) => {
    const {
        phoneNumber,
        isDisabled,
        isMasked,
        defaultCountry,
        preferredCountries,
        allowedCountries,
        enableCall,
        enableSMS,
        enableWhatsApp,
        enableTeams,
        enableCopy,
        enableContactSearch,
        popupRadius,
        animationDuration,
        iconSize,
        enableTelemetry,
        xrmContext,
        onChange,
    } = props;

    // Stable telemetry instance
    const telemetry = useRef(new TelemetryService(enableTelemetry)).current;

    // Country detection and selection
    const defaultCountryObj = useCountryDetection(defaultCountry);
    const [selectedCountry, setSelectedCountry] = useState<ICountryOption>(defaultCountryObj);

    // Country list
    const { preferred: preferredCountryObjs, all: allCountriesFiltered } = useMemo(
        () => filterCountries(ALL_COUNTRIES, allowedCountries, preferredCountries),
        [allowedCountries, preferredCountries]
    );

    // Phone input state — store national number as user types
    const [nationalNumber, setNationalNumber] = useState<string>(() => {
        if (!phoneNumber) return "";
        const parsed = parsePhone(phoneNumber);
        return parsed.isValid ? parsed.nationalNumber : phoneNumber;
    });

    // Toast state
    const [toast, setToast] = useState<{ msg: string; isError: boolean } | null>(null);
    const showToast = useCallback((msg: string, isError = false) => setToast({ msg, isError }), []);
    const dismissToast = useCallback(() => setToast(null), []);

    // Sync when D365 field value changes externally
    useEffect(() => {
        if (!phoneNumber) {
            setNationalNumber("");
            return;
        }
        const parsed = parsePhone(phoneNumber, selectedCountry.code as CountryCode);
        if (parsed.isValid) {
            setNationalNumber(parsed.nationalNumber);
            if (parsed.countryCode && parsed.countryCode !== selectedCountry.code) {
                const country = getCountryByCode(parsed.countryCode);
                if (country) setSelectedCountry(country);
            }
        }
    }, [phoneNumber]); // intentionally omit selectedCountry — only react to external prop change

    // Validation
    const validation = usePhoneValidation(nationalNumber, selectedCountry.code);

    // Notify PCF when E.164 changes
    useEffect(() => {
        if (validation.isReady) {
            onChange(validation.e164);
        }
    }, [validation.e164, validation.isReady]); // onChange is stable — intentional omission

    // Handlers
    const handleCountryChange = useCallback((country: ICountryOption) => {
        setSelectedCountry(country);
    }, []);

    const handleNumberChange = useCallback(
        (value: string) => {
            setNationalNumber(value);
            if (!value.trim()) onChange("");
        },
        [onChange]
    );

    const actionCtx = useMemo(
        () => ({ e164Number: validation.e164, xrmContext, telemetry, onToast: showToast }),
        [validation.e164, xrmContext, telemetry, showToast]
    );

    if (isMasked) {
        return (
            <div style={{ fontFamily: '"Segoe UI", sans-serif', padding: "6px 0", color: "#8a8886" }}>
                ••••••••••
            </div>
        );
    }

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 2, width: "100%", fontFamily: '"Segoe UI", sans-serif' }}>
            <div style={{ display: "flex", alignItems: "center", width: "100%", gap: 6 }}>
                {/* Country + Phone input joined visually */}
                <div style={{ display: "flex", flex: 1, minWidth: 0 }}>
                    <CountryPicker
                        selectedCountry={selectedCountry}
                        allCountries={allCountriesFiltered}
                        preferredCountries={preferredCountryObjs}
                        onSelect={handleCountryChange}
                        isDisabled={isDisabled}
                    />
                    <PhoneInput
                        value={nationalNumber}
                        isValid={validation.isValid || !nationalNumber}
                        isDisabled={isDisabled}
                        onChange={handleNumberChange}
                        onDialClick={validation.isReady ? () => handleCall(actionCtx) : undefined}
                    />
                </div>

                {/* Toast — renders to document.body portal, unclipped by D365 overflow:hidden */}
                <ToastNotification
                    message={toast?.msg ?? null}
                    isError={toast?.isError}
                    onDismiss={dismissToast}
                />

                {/* FAB action menu */}
                <ActionMenu
                        enableCall={enableCall}
                        enableSMS={enableSMS}
                        enableWhatsApp={enableWhatsApp}
                        enableTeams={enableTeams}
                        enableCopy={enableCopy}
                        enableContactSearch={enableContactSearch}
                        isNumberReady={validation.isReady}
                        iconSize={iconSize}
                        popupRadius={popupRadius}
                        animationDuration={animationDuration}
                        onCall={() => handleCall(actionCtx)}
                        onSMS={() => handleSMS(actionCtx)}
                        onWhatsApp={() => handleWhatsApp(actionCtx)}
                        onTeams={() => handleTeams(actionCtx)}
                        onCopy={() => handleCopy(actionCtx)}
                        onContactSearch={() => handleContactSearch(actionCtx)}
                    />
            </div>

            <ValidationMessage message={validation.error} />
        </div>
    );
};
