export interface AccountDetails {
    orgCode:string,
    email: string,
    updated: string
}


export interface LoginFormValues {
  orgCode: string;
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface OtpFormValues {
  email: string;
  otp: string;
}