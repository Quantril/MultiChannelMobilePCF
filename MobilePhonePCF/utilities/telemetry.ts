export interface ITelemetryEvent {
    action: string;
    properties: Record<string, string>;
    timestamp: string;
}

export class TelemetryService {
    private readonly _enabled: boolean;
    private readonly _history: ITelemetryEvent[] = [];

    constructor(enabled: boolean) {
        this._enabled = enabled;
    }

    public track(action: string, properties: Record<string, string> = {}): void {
        if (!this._enabled) return;

        const event: ITelemetryEvent = {
            action,
            properties,
            timestamp: new Date().toISOString(),
        };

        this._history.push(event);

        // Hook point: replace with Azure Application Insights or Power Platform telemetry
        // window.appInsights?.trackEvent({ name: action, properties });
    }

    public getHistory(): ITelemetryEvent[] {
        return [...this._history];
    }

    public getCount(action: string): number {
        return this._history.filter((e) => e.action === action).length;
    }
}
