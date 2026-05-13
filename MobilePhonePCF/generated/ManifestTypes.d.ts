/*
*This is auto generated from the ControlManifest.Input.xml file
*/

// Define IInputs and IOutputs Type. They should match with ControlManifest.
export interface IInputs {
    phoneNumber: ComponentFramework.PropertyTypes.StringProperty;
    DefaultCountry: ComponentFramework.PropertyTypes.StringProperty;
    PreferredCountries: ComponentFramework.PropertyTypes.StringProperty;
    AllowedCountries: ComponentFramework.PropertyTypes.StringProperty;
    EnableCall: ComponentFramework.PropertyTypes.TwoOptionsProperty;
    EnableSMS: ComponentFramework.PropertyTypes.TwoOptionsProperty;
    EnableWhatsApp: ComponentFramework.PropertyTypes.TwoOptionsProperty;
    EnableTeams: ComponentFramework.PropertyTypes.TwoOptionsProperty;
    EnableCopy: ComponentFramework.PropertyTypes.TwoOptionsProperty;
    EnableContactSearch: ComponentFramework.PropertyTypes.TwoOptionsProperty;
    PopupRadius: ComponentFramework.PropertyTypes.WholeNumberProperty;
    AnimationDuration: ComponentFramework.PropertyTypes.WholeNumberProperty;
    IconSize: ComponentFramework.PropertyTypes.WholeNumberProperty;
    EnableTelemetry: ComponentFramework.PropertyTypes.TwoOptionsProperty;
}
export interface IOutputs {
    phoneNumber?: string;
}
