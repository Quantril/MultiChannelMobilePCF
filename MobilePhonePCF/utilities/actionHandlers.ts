/* eslint-disable @typescript-eslint/no-explicit-any */
import {
    openDialer,
    openPhoneCallActivity,
    openSMS,
    openWhatsApp,
    openTeams,
    getRegardingFromContext,
} from "./d365Utils";
import { TelemetryService } from "./telemetry";

export interface IActionContext {
    e164Number: string;
    xrmContext: ComponentFramework.Context<any>;
    telemetry: TelemetryService;
    onToast: (msg: string, isError?: boolean) => void;
}

export const handleCall = async (ctx: IActionContext): Promise<void> => {
    const { e164Number, xrmContext, telemetry, onToast } = ctx;
    if (!e164Number) return;

    openDialer(e164Number, xrmContext);

    const regarding = getRegardingFromContext();
    await openPhoneCallActivity(
        xrmContext,
        e164Number,
        regarding.id ?? undefined,
        regarding.entityType ?? undefined,
        regarding.name ?? undefined
    );

    telemetry.track("call_initiated", { number: e164Number });
    onToast("Opening phone dialer…");
};

export const handleSMS = (ctx: IActionContext): void => {
    const { e164Number, xrmContext, telemetry, onToast } = ctx;
    if (!e164Number) return;
    openSMS(e164Number, xrmContext);
    telemetry.track("sms_initiated", { number: e164Number });
    onToast("Opening SMS…");
};

export const handleWhatsApp = (ctx: IActionContext): void => {
    const { e164Number, xrmContext, telemetry, onToast } = ctx;
    if (!e164Number) return;
    openWhatsApp(e164Number, xrmContext);
    telemetry.track("whatsapp_initiated", { number: e164Number });
    onToast("Opening WhatsApp…");
};

export const handleTeams = (ctx: IActionContext): void => {
    const { e164Number, xrmContext, telemetry, onToast } = ctx;
    if (!e164Number) return;
    openTeams(e164Number, xrmContext);
    telemetry.track("teams_initiated", { number: e164Number });
    onToast("Opening Teams…");
};

export const handleCopy = async (ctx: IActionContext): Promise<void> => {
    const { e164Number, telemetry, onToast } = ctx;
    if (!e164Number) return;

    try {
        if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(e164Number);
        } else {
            const el = document.createElement("textarea");
            el.value = e164Number;
            el.style.cssText = "position:fixed;opacity:0;top:0;left:0";
            document.body.appendChild(el);
            el.focus();
            el.select();
            const ok = document.execCommand("copy");
            document.body.removeChild(el);
            if (!ok) throw new Error("execCommand failed");
        }
        telemetry.track("number_copied", { number: e164Number, timestamp: new Date().toISOString() });
        onToast("Number copied ✓");
    } catch {
        onToast("Could not copy number", true);
    }
};

export const handleContactSearch = async (ctx: IActionContext): Promise<void> => {
    const { e164Number, xrmContext } = ctx;
    if (!e164Number) return;
    try {
        await xrmContext.navigation.openForm({ entityName: "contact" }, { mobilephone: e164Number });
    } catch (err) {
        console.warn("[MobilePhonePCF] Contact search error:", err);
    }
};
