import { parsePhoneNumber, isValidPhoneNumber, CountryCode, PhoneNumber } from "libphonenumber-js";

export interface IPhoneParseResult {
    isValid: boolean;
    e164: string;
    national: string;
    formatted: string;
    countryCode: CountryCode | undefined;
    nationalNumber: string;
    error: string | null;
}

export const parsePhone = (rawValue: string, defaultCountry?: CountryCode): IPhoneParseResult => {
    const empty: IPhoneParseResult = {
        isValid: false,
        e164: "",
        national: "",
        formatted: "",
        countryCode: defaultCountry,
        nationalNumber: "",
        error: null,
    };

    if (!rawValue || rawValue.trim() === "") return empty;

    try {
        const phone: PhoneNumber = parsePhoneNumber(rawValue, defaultCountry);

        if (!phone.isValid()) {
            return {
                ...empty,
                nationalNumber: phone.nationalNumber ?? rawValue,
                countryCode: phone.country ?? defaultCountry,
                error: `Invalid number for ${phone.country ?? defaultCountry ?? "unknown country"}`,
            };
        }

        return {
            isValid: true,
            e164: phone.format("E.164"),
            national: phone.formatNational(),
            formatted: phone.formatInternational(),
            countryCode: phone.country,
            nationalNumber: phone.nationalNumber,
            error: null,
        };
    } catch {
        return { ...empty, nationalNumber: rawValue, error: "Cannot parse phone number" };
    }
};

export const sanitizePhoneInput = (input: string): string => {
    if (input.startsWith("+")) {
        return "+" + input.slice(1).replace(/\D/g, "");
    }
    return input.replace(/\D/g, "");
};

export const isValidInternational = (e164: string): boolean => {
    try {
        return isValidPhoneNumber(e164);
    } catch {
        return false;
    }
};

export const buildE164 = (callingCode: string, nationalNumber: string): string => {
    const digits = nationalNumber.replace(/\D/g, "");
    const code = callingCode.replace(/\D/g, "");
    return `+${code}${digits}`;
};
