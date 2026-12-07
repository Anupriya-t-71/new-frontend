import { rootApi } from "@routeiq/api";

export interface HubAddress {
  line1: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
}

export interface HubLocation {
  type: "Point";
  coordinates: [number, number];
}

export interface HubDetails {
  _id: string;
  organizationId: string;
  name: string;
  code: string;
  isPrimary: boolean;
  address?: HubAddress;
  location?: HubLocation;
  timezone?: string;
  operatingHours?: {
    start: string;
    end: string;
  };
  status: "active" | "inactive";
}

export interface OrganizationDetails {
  _id: string;
  name: string;
  key: string;
  code?: string;
  primaryHubId?: string;
  operatingConfig?: {
    timezone: string;
    operatingHours: {
      start: string;
      end: string;
    };
    workingDays: number[];
  };
}

export interface GetOrgResponse {
  success: boolean;
  data: {
    organization: OrganizationDetails;
    hubs: HubDetails[];
  };
}

export interface UpdateHubPayload {
  name?: string;
  code?: string;
  address?: HubAddress;
  location?: HubLocation;
  timezone?: string;
  operatingHours?: {
    start: string;
    end: string;
  };
  status?: "active" | "inactive";
}

export const organizationApi = rootApi.injectEndpoints({
  endpoints: (builder) => ({
    getOnboardingOrganization: builder.query<GetOrgResponse, string>({
      query: (orgId) => `/organizations/${orgId}`,
      providesTags: ["Auth"],
    }),

    updateHub: builder.mutation<
      { success: boolean; data: HubDetails },
      { orgId: string; hubId: string; body: UpdateHubPayload }
    >({
      query: ({ orgId, hubId, body }) => ({
        url: `/organizations/${orgId}/hubs/${hubId}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Auth"],
    }),
  }),
});

export const {
  useGetOnboardingOrganizationQuery,
  useUpdateHubMutation,
} = organizationApi;
