import { useMemo } from "react";
import { CountryCode } from "libphonenumber-js";
import { parsePhone, buildE164, IPhoneParseResult } from "../utilities/phoneUtils";
import { getCountryByCode } from "../utilities/countryData";

export interface IPhoneValidationResult extends IPhoneParseResult {
    isReady: boolean;
}

export const usePhoneValidation = (
    nationalNumber: string,
    countryCode: string
): IPhoneValidationResult => {
    return useMemo((): IPhoneValidationResult => {
        if (!nationalNumber.trim()) {
            return {
                isValid: false,
                isReady: false,
                e164: "",
                national: "",
                formatted: "",
                countryCode: countryCode as CountryCode,
                nationalNumber: "",
                error: null,
            };
        }

        const country = getCountryByCode(countryCode);
        const callingCode = country?.callingCode ?? "";

        let result = parsePhone(nationalNumber, countryCode as CountryCode);

        if (!result.isValid && callingCode && !nationalNumber.startsWith("+")) {
            const e164Attempt = buildE164(callingCode, nationalNumber);
            result = parsePhone(e164Attempt);
        }

        return { ...result, isReady: result.isValid && result.e164 !== "" };
    }, [nationalNumber, countryCode]);
};
