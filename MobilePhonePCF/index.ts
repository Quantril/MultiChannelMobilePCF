import { IInputs, IOutputs } from "./generated/ManifestTypes";
import * as React from "react";
import * as ReactDOM from "react-dom";
import { MobilePhoneControl, IMobilePhoneControlProps } from "./components/MobilePhoneControl";

export class MobilePhonePCF implements ComponentFramework.StandardControl<IInputs, IOutputs> {
    private _container: HTMLDivElement;
    private _notifyOutputChanged: () => void;
    private _currentValue: string = "";

    public init(
        context: ComponentFramework.Context<IInputs>,
        notifyOutputChanged: () => void,
        _state: ComponentFramework.Dictionary,
        container: HTMLDivElement
    ): void {
        this._container = container;
        this._notifyOutputChanged = notifyOutputChanged;
        this._currentValue = context.parameters.phoneNumber.raw ?? "";
        container.style.width = "100%";
    }

    public updateView(context: ComponentFramework.Context<IInputs>): void {
        const props = this._buildProps(context);
        ReactDOM.render(React.createElement(MobilePhoneControl, props), this._container);
    }

    public getOutputs(): IOutputs {
        return { phoneNumber: this._currentValue };
    }

    public destroy(): void {
        ReactDOM.unmountComponentAtNode(this._container);
    }

    private _buildProps(context: ComponentFramework.Context<IInputs>): IMobilePhoneControlProps {
        return {
            phoneNumber: context.parameters.phoneNumber.raw ?? "",
            isDisabled:
                context.mode.isControlDisabled ||
                context.parameters.phoneNumber.security?.editable === false,
            isMasked: context.parameters.phoneNumber.security?.readable === false,

            defaultCountry: context.parameters.DefaultCountry?.raw ?? "IN",
            preferredCountries: this._parseCSV(context.parameters.PreferredCountries?.raw),
            allowedCountries: this._parseCSV(context.parameters.AllowedCountries?.raw),

            enableCall: context.parameters.EnableCall?.raw ?? true,
            enableSMS: context.parameters.EnableSMS?.raw ?? true,
            enableWhatsApp: context.parameters.EnableWhatsApp?.raw ?? true,
            enableTeams: context.parameters.EnableTeams?.raw ?? true,
            enableCopy: context.parameters.EnableCopy?.raw ?? true,
            enableContactSearch: context.parameters.EnableContactSearch?.raw ?? false,

            popupRadius: context.parameters.PopupRadius?.raw ?? 80,
            animationDuration: context.parameters.AnimationDuration?.raw ?? 250,
            iconSize: context.parameters.IconSize?.raw ?? 36,
            enableTelemetry: context.parameters.EnableTelemetry?.raw ?? false,

            xrmContext: context,

            onChange: (e164: string) => {
                this._currentValue = e164;
                this._notifyOutputChanged();
            },
        };
    }

    private _parseCSV(value: string | null | undefined): string[] {
        if (!value) return [];
        return value
            .split(",")
            .map((s) => s.trim().toUpperCase())
            .filter(Boolean);
    }
}
