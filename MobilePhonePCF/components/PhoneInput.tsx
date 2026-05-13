import * as React from "react";
import { useState } from "react";

interface IPhoneInputProps {
    value: string;
    isValid: boolean;
    isDisabled: boolean;
    onChange: (value: string) => void;
    onBlur?: () => void;
    onDialClick?: () => void;
    placeholder?: string;
}

export const PhoneInput: React.FC<IPhoneInputProps> = ({
    value,
    isValid,
    isDisabled,
    onChange,
    onBlur,
    onDialClick,
    placeholder = "Mobile number",
}) => {
    const [isFocused, setIsFocused] = useState(false);
    const isInvalid = value.length > 0 && !isValid;

    const borderColor = isInvalid ? "#a4262c" : isFocused ? "#0078d4" : "#8a8886";
    const borderWidth = isFocused ? 2 : 1;

    const sharedStyle: React.CSSProperties = {
        flex: 1,
        height: 32,
        padding: "0 8px",
        borderTop: `${borderWidth}px solid ${borderColor}`,
        borderRight: `${borderWidth}px solid ${borderColor}`,
        borderBottom: `${borderWidth}px solid ${borderColor}`,
        borderLeft: "none",
        borderRadius: "0 2px 2px 0",
        fontSize: 14,
        fontFamily: '"Segoe UI", sans-serif',
        outline: "none",
        minWidth: 120,
        boxSizing: "border-box",
    };

    // In read/disabled mode: render as a clickable button that opens the dialer
    if (isDisabled) {
        return (
            <button
                type="button"
                aria-label={value ? `Call ${value}` : "No number"}
                onClick={() => value && onDialClick?.()}
                style={{
                    ...sharedStyle,
                    backgroundColor: "#f3f2f1",
                    color: value ? "#323130" : "#a19f9d",
                    cursor: value && onDialClick ? "pointer" : "default",
                    textAlign: "left",
                    display: "flex",
                    alignItems: "center",
                    textDecoration: value && onDialClick ? "underline" : "none",
                    textDecorationColor: "#0078d4",
                }}
            >
                {value || placeholder}
            </button>
        );
    }

    return (
        <input
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            value={value}
            placeholder={placeholder}
            aria-label="Mobile number"
            aria-invalid={isInvalid}
            onChange={(e) => {
                const raw = e.target.value;
                const sanitized = raw.startsWith("+")
                    ? "+" + raw.slice(1).replace(/[^\d\s\-()]/g, "")
                    : raw.replace(/[^\d\s\-()]/g, "");
                onChange(sanitized);
            }}
            onFocus={() => setIsFocused(true)}
            onBlur={() => {
                setIsFocused(false);
                onBlur?.();
            }}
            style={{
                ...sharedStyle,
                color: "#323130",
                backgroundColor: "#ffffff",
                transition: "border-color 0.1s",
            }}
        />
    );
};
