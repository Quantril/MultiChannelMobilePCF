import * as React from "react";
import { useCallback, useMemo, useState, useEffect, useRef } from "react";
import * as ReactDOM from "react-dom";
import { TooltipHost } from "@fluentui/react";
import {
    CallIcon,
    SMSIcon,
    WhatsAppIcon,
    TeamsIcon,
    CopyIcon,
    PersonSearchIcon,
    MoreHorizIcon,
    CloseIcon,
} from "./Icons";
import { useActionMenu } from "../hooks/useActionMenu";

interface IActionDef {
    key: string;
    label: string;
    icon: React.ReactElement;
    backgroundColor: string;
    onClick: () => void;
}

export interface IActionMenuProps {
    enableCall: boolean;
    enableSMS: boolean;
    enableWhatsApp: boolean;
    enableTeams: boolean;
    enableCopy: boolean;
    enableContactSearch: boolean;
    isNumberReady: boolean;
    iconSize: number;
    popupRadius: number;
    animationDuration: number;
    onCall: () => void;
    onSMS: () => void;
    onWhatsApp: () => void;
    onTeams: () => void;
    onCopy: () => void;
    onContactSearch: () => void;
}

/**
 * Returns arc start/end degrees based on where the trigger sits in the viewport.
 *
 * - Right half of screen  → arc goes UP and LEFT  (90° → 200°) so buttons never clip the right edge
 * - Left half of screen   → arc goes UP and RIGHT (−20° → 90°)
 * - Center / desktop      → symmetric upward arc  (25° → 155°)
 *
 * Standard math angles: 0°=right, 90°=up, 180°=left. Y is negated for CSS.
 */
const arcForTrigger = (triggerX: number): { start: number; end: number } => {
    const vw = window.innerWidth;
    const rightThird  = vw * 0.67;
    const leftThird   = vw * 0.33;

    if (triggerX > rightThird) return { start: 90,  end: 210 };   // fan left & up
    if (triggerX < leftThird)  return { start: -30, end: 90  };   // fan right & up
    return                            { start: 25,  end: 155 };   // symmetric
};

const calculatePositions = (
    count: number,
    radius: number,
    triggerX: number
): Array<{ x: number; y: number }> => {
    if (count === 0) return [];
    if (count === 1) return [{ x: 0, y: -radius }];

    const { start, end } = arcForTrigger(triggerX);
    return Array.from({ length: count }, (_, i) => {
        const deg = start + (i / (count - 1)) * (end - start);
        const rad = (deg * Math.PI) / 180;
        return { x: radius * Math.cos(rad), y: -radius * Math.sin(rad) };
    });
};

/** Clamp a button's left/top so it stays fully inside the viewport. */
const clampToViewport = (
    left: number, top: number, size: number, margin = 8
): { left: number; top: number } => ({
    left: Math.max(margin, Math.min(left, window.innerWidth  - size - margin)),
    top:  Math.max(margin, Math.min(top,  window.innerHeight - size - margin)),
});

export const ActionMenu: React.FC<IActionMenuProps> = (props) => {
    const {
        enableCall, enableSMS, enableWhatsApp, enableTeams, enableCopy, enableContactSearch,
        isNumberReady, iconSize, popupRadius, animationDuration,
        onCall, onSMS, onWhatsApp, onTeams, onCopy, onContactSearch,
    } = props;

    const portalRef = useRef<HTMLDivElement>(null);
    const { isOpen, toggle, close, menuRef, triggerRef } = useActionMenu(portalRef);

    const triggerSize = Math.round(iconSize * 0.85);
    const svgSize     = Math.round(iconSize * 0.5);

    const [triggerCenter, setTriggerCenter] = useState<{ x: number; y: number } | null>(null);

    const updateTriggerCenter = useCallback(() => {
        if (triggerRef.current) {
            const r = triggerRef.current.getBoundingClientRect();
            setTriggerCenter({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
        }
    }, []);

    useEffect(() => {
        if (isOpen) {
            updateTriggerCenter();
            window.addEventListener("scroll", updateTriggerCenter, true);
            window.addEventListener("resize", updateTriggerCenter);
            return () => {
                window.removeEventListener("scroll", updateTriggerCenter, true);
                window.removeEventListener("resize", updateTriggerCenter);
            };
        } else {
            setTriggerCenter(null);
        }
        return undefined;
    }, [isOpen, updateTriggerCenter]);

    const actions = useMemo<IActionDef[]>(() => {
        const defs: IActionDef[] = [];
        if (enableCall)
            defs.push({ key: "call",    label: "Call",         icon: <CallIcon         size={svgSize} color="#fff" />, backgroundColor: "#107c10", onClick: onCall });
        if (enableSMS)
            defs.push({ key: "sms",     label: "SMS",          icon: <SMSIcon          size={svgSize} color="#fff" />, backgroundColor: "#0078d4", onClick: onSMS });
        if (enableWhatsApp)
            defs.push({ key: "whatsapp",label: "WhatsApp",     icon: <WhatsAppIcon     size={svgSize} color="#fff" />, backgroundColor: "#25d366", onClick: onWhatsApp });
        if (enableTeams)
            defs.push({ key: "teams",   label: "Teams",        icon: <TeamsIcon        size={svgSize} color="#fff" />, backgroundColor: "#6264a7", onClick: onTeams });
        if (enableCopy)
            defs.push({ key: "copy",    label: "Copy Number",  icon: <CopyIcon         size={svgSize} color="#fff" />, backgroundColor: "#797775", onClick: onCopy });
        if (enableContactSearch)
            defs.push({ key: "contact", label: "Find Contact", icon: <PersonSearchIcon size={svgSize} color="#fff" />, backgroundColor: "#c239b3", onClick: onContactSearch });
        return defs;
    }, [enableCall, enableSMS, enableWhatsApp, enableTeams, enableCopy, enableContactSearch, svgSize,
        onCall, onSMS, onWhatsApp, onTeams, onCopy, onContactSearch]);

    const handleActionClick = useCallback(
        (action: IActionDef) => {
            if (!isNumberReady) return;
            close();
            setTimeout(() => action.onClick(), 50);
        },
        [isNumberReady, close]
    );

    const portalContent = triggerCenter
        ? ReactDOM.createPortal(
            <div
                ref={portalRef}
                style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                    pointerEvents: "none",
                    zIndex: 1000000,
                    overflow: "visible",
                }}
            >
                {(() => {
                    // Compute arc-aware positions using live trigger x-coordinate
                    const positions = calculatePositions(actions.length, popupRadius, triggerCenter.x);
                    const visible   = isOpen && isNumberReady;

                    return actions.map((action, idx) => {
                        const pos     = positions[idx];
                        const rawLeft = triggerCenter.x + (pos?.x ?? 0) - iconSize / 2;
                        const rawTop  = triggerCenter.y + (pos?.y ?? 0) - iconSize / 2;
                        const { left, top } = clampToViewport(rawLeft, rawTop, iconSize);
                        const delay   = visible ? idx * 40 : (actions.length - 1 - idx) * 25;

                        return (
                            <TooltipHost key={action.key} content={action.label}>
                                <button
                                    type="button"
                                    aria-label={action.label}
                                    tabIndex={visible ? 0 : -1}
                                    onClick={() => handleActionClick(action)}
                                    style={{
                                        position: "absolute",
                                        left,
                                        top,
                                        width: iconSize,
                                        height: iconSize,
                                        borderRadius: "50%",
                                        border: "none",
                                        cursor: "pointer",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        backgroundColor: action.backgroundColor,
                                        boxShadow: "0 3px 14px rgba(0,0,0,0.32)",
                                        padding: 0,
                                        pointerEvents: visible ? "auto" : "none",
                                        transform: visible ? "scale(1)" : "scale(0)",
                                        opacity: visible ? 1 : 0,
                                        transition: [
                                            `transform ${animationDuration}ms cubic-bezier(0.34,1.56,0.64,1) ${delay}ms`,
                                            `opacity ${Math.round(animationDuration * 0.6)}ms ease ${delay}ms`,
                                        ].join(", "),
                                        zIndex: 1000001,
                                        // Ensure touch events fire in WebView
                                        WebkitTapHighlightColor: "transparent",
                                        touchAction: "manipulation",
                                    }}
                                >
                                    {action.icon}
                                </button>
                            </TooltipHost>
                        );
                    });
                })()}
            </div>,
            document.body
        )
        : null;

    return (
        <div
            ref={menuRef}
            style={{
                position: "relative",
                width: triggerSize,
                height: triggerSize,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
            }}
            aria-label="Phone actions"
        >
            {portalContent}

            <TooltipHost
                content={
                    isNumberReady
                        ? isOpen ? "Close" : "Phone actions"
                        : "Enter a valid number first"
                }
            >
                <button
                    type="button"
                    ref={triggerRef}
                    onClick={toggle}
                    disabled={!isNumberReady}
                    aria-label={isOpen ? "Close phone actions" : "Open phone actions"}
                    aria-expanded={isOpen}
                    aria-haspopup="true"
                    style={{
                        width: triggerSize,
                        height: triggerSize,
                        borderRadius: "50%",
                        border: "none",
                        cursor: isNumberReady ? "pointer" : "not-allowed",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: isNumberReady ? (isOpen ? "#005a9e" : "#0078d4") : "#c8c6c4",
                        color: "#ffffff",
                        boxShadow: isNumberReady ? "0 2px 8px rgba(0,120,212,0.35)" : "none",
                        position: "relative",
                        zIndex: 20,
                        transition: "background-color 0.15s, transform 0.2s",
                        transform: isOpen ? "rotate(45deg)" : "rotate(0deg)",
                        padding: 0,
                        WebkitTapHighlightColor: "transparent",
                        touchAction: "manipulation",
                    }}
                >
                    {isOpen
                        ? <CloseIcon    size={Math.round(triggerSize * 0.45)} color="#fff" />
                        : <MoreHorizIcon size={Math.round(triggerSize * 0.45)} color="#fff" />
                    }
                </button>
            </TooltipHost>
        </div>
    );
};
