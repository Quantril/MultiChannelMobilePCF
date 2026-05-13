import { useState, useCallback } from "react";

export const useClipboard = (resetDelay = 2000) => {
    const [copied, setCopied] = useState(false);

    const copy = useCallback(
        async (text: string): Promise<boolean> => {
            try {
                if (navigator.clipboard?.writeText) {
                    await navigator.clipboard.writeText(text);
                } else {
                    const el = document.createElement("textarea");
                    el.value = text;
                    el.style.cssText = "position:fixed;opacity:0;top:0;left:0";
                    document.body.appendChild(el);
                    el.focus();
                    el.select();
                    const success = document.execCommand("copy");
                    document.body.removeChild(el);
                    if (!success) throw new Error("execCommand failed");
                }
                setCopied(true);
                setTimeout(() => setCopied(false), resetDelay);
                return true;
            } catch {
                setCopied(false);
                return false;
            }
        },
        [resetDelay]
    );

    return { copy, copied };
};
