import { rootApi } from "@routeiq/api";

export interface LoginPayload {
  orgCode: string;
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface VerifyOtpPayload {
  email: string;
  otp: string;
}

export interface UserData {
  id: string;
  name: string;
  email: string;
  roleName: string;
  twoFactorEnabled?: boolean;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  requireOtp: boolean;
  user: UserData;
  message?: string;
  success?: boolean;
}

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
}

export interface OrganizationRecord {
  _id?: string;
  id?: string;
  name: string;
  code: string;
  primaryHubId?: string | null;
}

export interface HubRecord {
  _id?: string;
  id?: string;
  name: string;
  code: string;
  address?: {
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
  };
  status?: string;
  isPrimary?: boolean;
}

export interface OrganizationListResponse {
  items: OrganizationRecord[];
  page: number;
  limit: number;
  total: number;
}

export interface OrganizationDetailsResponse {
  organization: OrganizationRecord;
  hubs: HubRecord[];
}

export interface SelectOperationalHubResponse {
  accessToken: string;
  operationalHub: {
    id: string;
    organizationId: string;
    name: string;
    code: string;
    isPrimary: boolean;
  };
}

export const authApi = rootApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<AuthResponse, LoginPayload>({
      query: (credentials) => ({
        url: "/auth/login",
        method: "POST",
        body: credentials,
      }),
      invalidatesTags: ["Auth"],
    }),

    verifyOtp: builder.mutation<AuthResponse, VerifyOtpPayload>({
      query: (body) => ({
        url: "/auth/verifyotp",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Auth"],
    }),

    getLoginUser: builder.query<AuthResponse, void>({
      query: () => "/auth/getlogin",
      providesTags: ["Auth"],
    }),

    getOrganizations: builder.query<OrganizationListResponse, void>({
      query: () => "/organizations?page=1&limit=100",
      transformResponse: (response: ApiEnvelope<OrganizationListResponse>) =>
        response.data,
      providesTags: ["Auth"],
    }),

    getOrganization: builder.query<OrganizationDetailsResponse, string>({
      query: (organizationId) =>
        `/organizations/${encodeURIComponent(organizationId)}`,
      transformResponse: (response: ApiEnvelope<OrganizationDetailsResponse>) =>
        response.data,
      providesTags: ["Auth"],
    }),

    selectOperationalHub: builder.mutation<
      SelectOperationalHubResponse,
      { organizationId: string; hubId: string }
    >({
      query: (body) => ({
        url: "/auth/select-hub",
        method: "POST",
        body,
      }),
      transformResponse: (
        response: ApiEnvelope<SelectOperationalHubResponse>,
      ) => response.data,
      invalidatesTags: ["Auth"],
    }),
  }),
});

export const {
  useLoginMutation,
  useVerifyOtpMutation,
  useGetLoginUserQuery,
  useLazyGetOrganizationsQuery,
  useLazyGetOrganizationQuery,
  useSelectOperationalHubMutation,
} = authApi;
