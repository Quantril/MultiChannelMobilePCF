import * as React from "react";
import { TooltipHost } from "@fluentui/react";

export interface IActionButtonProps {
    icon: React.ReactElement;
    label: string;
    color?: string;
    backgroundColor?: string;
    onClick: () => void;
    size: number;
    offsetX: number;
    offsetY: number;
    animationDelay: number;
    isVisible: boolean;
    animationDuration: number;
    tabIndex?: number;
}

export const ActionButton: React.FC<IActionButtonProps> = ({
    icon,
    label,
    color,
    backgroundColor,
    onClick,
    size,
    offsetX,
    offsetY,
    animationDelay,
    isVisible,
    animationDuration,
    tabIndex = 0,
}) => {
    const style: React.CSSProperties = {
        position: "absolute",
        width: size,
        height: size,
        borderRadius: "50%",
        border: "none",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        left: `calc(50% - ${size / 2}px)`,
        top: `calc(50% - ${size / 2}px)`,
        color: color ?? "#323130",
        backgroundColor: backgroundColor ?? "#ffffff",
        boxShadow: "0 2px 8px rgba(0,0,0,0.22)",
        transform: isVisible
            ? `translate(${offsetX}px, ${offsetY}px) scale(1)`
            : "translate(0px, 0px) scale(0)",
        opacity: isVisible ? 1 : 0,
        transition: `transform ${animationDuration}ms cubic-bezier(0.34,1.56,0.64,1) ${animationDelay}ms, opacity ${Math.round(animationDuration * 0.6)}ms ease ${animationDelay}ms`,
        pointerEvents: isVisible ? "auto" : "none",
        zIndex: 10,
        padding: 0,
        lineHeight: 1,
    };

    return (
        <TooltipHost content={label}>
            <button
                style={style}
                onClick={(e) => {
                    e.stopPropagation();
                    onClick();
                }}
                onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onClick();
                    }
                }}
                aria-label={label}
                tabIndex={isVisible ? tabIndex : -1}
            >
                {icon}
            </button>
        </TooltipHost>
    );
};
