import * as React from "react";

interface IValidationMessageProps {
    message: string | null;
}

export const ValidationMessage: React.FC<IValidationMessageProps> = ({ message }) => {
    if (!message) return null;
    return (
        <div
            role="alert"
            aria-live="polite"
            style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                marginTop: 4,
                color: "#a4262c",
                fontSize: 12,
                fontFamily: '"Segoe UI", sans-serif',
            }}
        >
            <span aria-hidden="true">⚠</span>
            <span>{message}</span>
        </div>
    );
};
