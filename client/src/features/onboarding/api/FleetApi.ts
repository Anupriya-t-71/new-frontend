import { rootApi } from "@routeiq/api";

export interface FleetScope {
  organizationId: string;
  hubId: string;
}

export type FleetTier = "20-35" | "36-50" | "custom";
export type VehicleBodyType =
  "dry_van" | "refrigerated" | "open_body" | "flatbed" | "tanker" | "other";
export type TelematicsFeed = "active_gps" | "obd_ii" | "none";

export interface FleetVehicle {
  _id: string;
  registrationPlate: string;
  model: string;
  payloadCapacity: { value: number; unit: "kg" | "ton" };
  bodyType: VehicleBodyType;
  telematicsFeed: TelematicsFeed;
  status: "active" | "inactive";
}

export interface FleetVehicleInput {
  registrationPlate: string;
  model: string;
  payloadCapacity: { value: number; unit: "kg" | "ton" };
  bodyType: VehicleBodyType;
  telematicsFeed: TelematicsFeed;
}

export interface FleetConfiguration {
  fleetTier: FleetTier;
  maxStopsPerRoute: number;
  defaultStartOrigin: string;
  serviceDurationBufferMinutes: number;
  autoSyncTelematics: boolean;
}

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
}

const fleetPath = (scope: FleetScope) =>
  "/organizations/" +
  encodeURIComponent(scope.organizationId) +
  "/hubs/" +
  encodeURIComponent(scope.hubId);

export const fleetApi = rootApi.injectEndpoints({
  endpoints: (builder) => ({
    getFleetVehicles: builder.query<FleetVehicle[], FleetScope>({
      query: (scope) => fleetPath(scope) + "/vehicles",
      transformResponse: (response: ApiEnvelope<FleetVehicle[]>) => response.data,
      providesTags: ["Fleet"],
    }),
    createFleetVehicle: builder.mutation<
      FleetVehicle,
      { scope: FleetScope; vehicle: FleetVehicleInput }
    >({
      query: ({ scope, vehicle }) => ({
        url: fleetPath(scope) + "/vehicles",
        method: "POST",
        body: vehicle,
      }),
      transformResponse: (response: ApiEnvelope<FleetVehicle>) => response.data,
      invalidatesTags: ["Fleet"],
    }),
    deactivateFleetVehicle: builder.mutation<
      FleetVehicle,
      { scope: FleetScope; vehicleId: string }
    >({
      query: ({ scope, vehicleId }) => ({
        url: fleetPath(scope) + "/vehicles/" + encodeURIComponent(vehicleId),
        method: "DELETE",
      }),
      transformResponse: (response: ApiEnvelope<FleetVehicle>) => response.data,
      invalidatesTags: ["Fleet"],
    }),
    getFleetConfiguration: builder.query<FleetConfiguration | null, FleetScope>({
      query: (scope) => fleetPath(scope) + "/fleet-configuration",
      transformResponse: (response: ApiEnvelope<FleetConfiguration | null>) => response.data,
      providesTags: ["Fleet"],
    }),
    saveFleetConfiguration: builder.mutation<
      FleetConfiguration,
      { scope: FleetScope; configuration: FleetConfiguration }
    >({
      query: ({ scope, configuration }) => ({
        url: fleetPath(scope) + "/fleet-configuration",
        method: "PUT",
        body: configuration,
      }),
      transformResponse: (response: ApiEnvelope<FleetConfiguration>) => response.data,
      invalidatesTags: ["Fleet"],
    }),
  }),
});

export const {
  useGetFleetVehiclesQuery,
  useCreateFleetVehicleMutation,
  useDeactivateFleetVehicleMutation,
  useGetFleetConfigurationQuery,
  useSaveFleetConfigurationMutation,
} = fleetApi;
