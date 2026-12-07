export interface FormFieldConfig {
  name: "orgCode" | "email" | "password" | "rememberMe";
  label: string;
  type: string;
  fieldType: string;
  placeholder?: string;
  mandatory?: boolean;
  autoComplete?: string;
  defaultValue?: string | boolean;
}

export const loginFormFields = {
  form_name: "login",
  frontend_reference: "LOGIN",
  backend_bind: "login",
  tags: {
    provide: ["login"],
    invalidatedTags: ["login"],
  },
  fields: [
    {
      name: "orgCode",
      label: "Organization code",
      type: "text",
      fieldType: "text",
      placeholder: "e.g. MAH-LOGIX",
      mandatory: true,
      autoComplete: "organization"
    },
    {
      name: "email",
      label: "Work email",
      type: "email",
      fieldType: "email",
      placeholder: "enter work email",
      mandatory: true,
      autoComplete: "username"
    },
    {
      name: "password",
      label: "Password",
      type: "password",
      fieldType: "password",
      placeholder: "Enter password",
      mandatory: true,
      autoComplete: "current-password"
    },
    {
      name: "rememberMe",
      label: "Remember this device",
      type: "checkbox",
      fieldType: "checkbox",
      mandatory: false,
      defaultValue: true,
    },
  ] as FormFieldConfig[],
};

export type OtpFieldName = "otp";

export interface OtpFieldConfig {
  name: OtpFieldName;
  label: string;
  fieldType: "email" | "text" | "otp-boxes";
  placeholder: string;
  mandatory: boolean;
}

export const otpDetails = {
  form_name: "otpLogin",
  frontend_reference: "OTP_LOGIN",
  backend_bind: "otp",
  tags: {
    provide: ["otp"],
    invalidatedTags: ["otp"],
  },
  fields: [
    {
      name: "otp",
      label: "Authentication code",
      fieldType: "otp-boxes",
      placeholder: "6-digit OTP",
      mandatory: true,
    },
  ] as OtpFieldConfig[],
};