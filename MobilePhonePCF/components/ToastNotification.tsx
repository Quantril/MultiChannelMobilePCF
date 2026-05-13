import * as React from "react";
import { useEffect } from "react";
import * as ReactDOM from "react-dom";

interface IToastProps {
    message: string | null;
    isError?: boolean;
    onDismiss: () => void;
    duration?: number;
}

export const ToastNotification: React.FC<IToastProps> = ({
    message,
    isError = false,
    onDismiss,
    duration = 2500,
}) => {
    useEffect(() => {
        if (!message) return;
        const t = setTimeout(onDismiss, duration);
        return () => clearTimeout(t);
    }, [message, onDismiss, duration]);

    if (!message) return null;

    // Render into a portal so D365's overflow:hidden form cells cannot clip it.
    // Fixed to the bottom-right of the viewport — always fully visible.
    return ReactDOM.createPortal(
        <div
            role="status"
            aria-live="polite"
            style={{
                position: "fixed",
                bottom: 24,
                right: 24,
                backgroundColor: "#ffffff",
                border: `1px solid ${isError ? "#a4262c" : "#107c10"}`,
                borderRadius: 4,
                padding: "8px 14px",
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontSize: 13,
                fontFamily: '"Segoe UI", sans-serif',
                color: isError ? "#a4262c" : "#107c10",
                boxShadow: "0 4px 16px rgba(0,0,0,0.18)",
                whiteSpace: "nowrap",
                zIndex: 2000000,
                pointerEvents: "none",
            }}
        >
            <span aria-hidden="true">{isError ? "✗" : "✓"}</span>
            {message}
        </div>,
        document.body
    );
};
