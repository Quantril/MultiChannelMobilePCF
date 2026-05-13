import { useState, useEffect } from "react";
import { getCountryByCode, ICountryOption, ALL_COUNTRIES } from "../utilities/countryData";

export const useCountryDetection = (defaultCountry: string): ICountryOption => {
    const [detected, setDetected] = useState<ICountryOption>(
        () => getCountryByCode(defaultCountry) ?? ALL_COUNTRIES[0]
    );

    useEffect(() => {
        const explicit = getCountryByCode(defaultCountry);
        if (explicit) {
            setDetected(explicit);
            return;
        }

        const locale = navigator.language ?? (navigator.languages && navigator.languages[0]) ?? "en-IN";
        const regionTag = locale.split("-")[1];
        if (regionTag) {
            const fromLocale = getCountryByCode(regionTag);
            if (fromLocale) { setDetected(fromLocale); return; }
        }

        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const tzMap: Record<string, string> = {
            "Asia/Kolkata": "IN", "Asia/Calcutta": "IN",
            "America/New_York": "US", "America/Los_Angeles": "US",
            "Europe/London": "GB", "Asia/Dubai": "AE",
            "Asia/Singapore": "SG", "Australia/Sydney": "AU",
            "America/Toronto": "CA",
        };
        const tzCountry = getCountryByCode(tzMap[tz] ?? "IN");
        if (tzCountry) setDetected(tzCountry);
    }, [defaultCountry]);

    return detected;
};
