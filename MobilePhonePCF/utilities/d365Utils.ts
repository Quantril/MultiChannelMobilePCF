/* eslint-disable @typescript-eslint/no-explicit-any */

type XrmContext = ComponentFramework.Context<any>;

// Opens a URL in a new tab using an anchor-click approach.
// Avoids window.open() which D365's parent frame intercepts and navigates same-window.
const openNewTab = (url: string): void => {
    try {
        const a = document.createElement("a");
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.style.display = "none";
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
            if (document.body.contains(a)) document.body.removeChild(a);
        }, 200);
    } catch {
        // Last-resort fallback — only navigates current frame, better than nothing
        window.open(url, "_blank");
    }
};

// Opens a URI scheme (tel:, sms:, whatsapp://) via same-window navigation.
// WebViews forward native schemes to the OS; browsers handle tel: / sms: natively.
const openScheme = (uri: string): void => {
    window.location.href = uri;
};

// ─── Public API ───────────────────────────────────────────────────────────────

export const openDialer = (e164Number: string, _context?: XrmContext): void => {
    // tel: is handled natively by every browser / WebView — same-window is correct.
    openScheme(`tel:${e164Number}`);
};

export const openPhoneCallActivity = async (
    context: XrmContext,
    e164Number: string,
    regardingId?: string,
    regardingEntityType?: string,
    regardingName?: string
): Promise<void> => {
    const formParameters: Record<string, any> = {
        phonenumber: e164Number,
        directioncode: true,
        subject: `Call ${e164Number}`,
    };
    if (regardingId && regardingEntityType) {
        formParameters["regardingobjectid"]     = regardingId;
        formParameters["regardingobjectidtype"] = regardingEntityType;
        formParameters["regardingobjectidname"] = regardingName ?? "";
    }
    try {
        await context.navigation.openForm(
            { entityName: "phonecall", useQuickCreateForm: true },
            formParameters
        );
    } catch (err) {
        console.warn("[MobilePhonePCF] Could not open Phone Call form:", err);
    }
};

export const openSMS = (e164Number: string, _context?: XrmContext): void => {
    openScheme(`sms:${e164Number}`);
};

export const openWhatsApp = (e164Number: string, _context?: XrmContext): void => {
    const digits = e164Number.replace(/^\+/, "");
    // wa.me is WhatsApp's universal link — opens the app on mobile, WhatsApp Web on desktop.
    // Always open in a new tab; never navigate the current frame.
    openNewTab(`https://wa.me/${digits}`);
};

export const openTeams = (e164Number: string, _context?: XrmContext): void => {
    const digits = e164Number.replace(/^\+/, "");
    // Teams PSTN deep link — new tab on all platforms.
    openNewTab(`https://teams.microsoft.com/l/call/0/0?users=4:+${digits}`);
};

export const getRegardingFromContext = (): {
    id: string | null;
    entityType: string | null;
    name: string | null;
} => {
    try {
        const page = (window as any).Xrm?.Page ?? (window as any).parent?.Xrm?.Page;
        if (!page) return { id: null, entityType: null, name: null };
        return {
            id:         page.data?.entity?.getId?.() ?? null,
            entityType: page.data?.entity?.getEntityName?.() ?? null,
            name:       page.data?.entity?.getEntityReference?.()?.name ?? null,
        };
    } catch {
        return { id: null, entityType: null, name: null };
    }
};
