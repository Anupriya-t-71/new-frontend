export const Auth_Storage_Keys = {
  ACCESS_TOKEN: "routeiq_access_token",
  REFRESH_TOKEN: "routeiq_refresh_token",
  USER: "routeiq_user",
  ORG_CODE: "routeiq_org_code",
  ORGANIZATION: "routeiq_organization",
  OPERATIONAL_HUB: "routeiq_operational_hub",
} as const;

export const setAuthTokens = (accessToken: string, refreshToken?: string) => {
  localStorage.setItem(Auth_Storage_Keys.ACCESS_TOKEN, accessToken);
  if (refreshToken) {
    localStorage.setItem(Auth_Storage_Keys.REFRESH_TOKEN, refreshToken);
  }
};

export const getAccessToken = (): string | null => {
  return localStorage.getItem(Auth_Storage_Keys.ACCESS_TOKEN);
};

export const getRefreshToken = (): string | null => {
  return localStorage.getItem(Auth_Storage_Keys.REFRESH_TOKEN);
};

export const clearAuthStorage = () => {
  localStorage.removeItem(Auth_Storage_Keys.ACCESS_TOKEN);
  localStorage.removeItem(Auth_Storage_Keys.REFRESH_TOKEN);
  localStorage.removeItem(Auth_Storage_Keys.USER);
  localStorage.removeItem(Auth_Storage_Keys.ORG_CODE);
  localStorage.removeItem(Auth_Storage_Keys.ORGANIZATION);
  localStorage.removeItem(Auth_Storage_Keys.OPERATIONAL_HUB);
};
