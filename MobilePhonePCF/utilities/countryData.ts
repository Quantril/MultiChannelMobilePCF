import { getCountries, getCountryCallingCode, CountryCode } from "libphonenumber-js";

export interface ICountryOption {
    code: CountryCode;
    callingCode: string;
    name: string;
    flag: string;
}

export const getFlagEmoji = (countryCode: string): string => {
    const code = countryCode.toUpperCase();
    if (code.length !== 2) return "🌐";
    return String.fromCodePoint(...code.split("").map((c) => 0x1f1e6 - 65 + c.charCodeAt(0)));
};

const _displayNames = new Intl.DisplayNames(["en"], { type: "region" });

const _buildCountryList = (): ICountryOption[] => {
    return getCountries()
        .map((code) => {
            try {
                return {
                    code,
                    callingCode: `+${getCountryCallingCode(code)}`,
                    name: _displayNames.of(code) ?? code,
                    flag: getFlagEmoji(code),
                };
            } catch {
                return null;
            }
        })
        .filter((c): c is ICountryOption => c !== null)
        .sort((a, b) => a.name.localeCompare(b.name));
};

export const ALL_COUNTRIES: ICountryOption[] = _buildCountryList();

export const getCountryByCode = (code: string): ICountryOption | undefined =>
    ALL_COUNTRIES.find((c) => c.code === code.toUpperCase());

export const filterCountries = (
    countries: ICountryOption[],
    allowedCodes: string[],
    preferredCodes: string[]
): { preferred: ICountryOption[]; all: ICountryOption[] } => {
    const filtered =
        allowedCodes.length > 0
            ? countries.filter((c) => allowedCodes.includes(c.code))
            : countries;

    const preferred = preferredCodes
        .map((code) => filtered.find((c) => c.code === code))
        .filter((c): c is ICountryOption => c !== undefined);

    const preferredSet = new Set(preferredCodes);
    const rest = filtered.filter((c) => !preferredSet.has(c.code));

    return { preferred, all: [...preferred, ...rest] };
};
