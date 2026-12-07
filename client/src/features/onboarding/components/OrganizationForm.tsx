import { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import { Input, Button, Select} from "@routeiq/ui"
import {
  useGetOnboardingOrganizationQuery,
  useUpdateHubMutation,
  type HubAddress,
} from "@/features/onboarding/api/OrganizationApi";
import {
  organizationFormConfig,
  type OrgFormFieldConfig,
} from "@/features/onboarding/onboardingFrom";
import { DepotMap } from "@/features/onboarding/components/DepotMap";
import { IoSearchOutline } from "react-icons/io5";
import { Auth_Storage_Keys } from "@/features/auth/api/token";
import { FaArrowRightLong } from "react-icons/fa6";
import { toast,ToastContainer } from "react-toastify";
import { OrganizationFormProps, OrganizationFormValues} from "@/features/onboarding/types/onboarding.types"


export default function OrganizationForm({ handleTabChange }: OrganizationFormProps) {
  const savedOrganization = localStorage.getItem(Auth_Storage_Keys.ORGANIZATION);
  let orgId = import.meta.env.VITE_ORGANIZATION_ID ?? "";
  try {
    const organization = savedOrganization
      ? (JSON.parse(savedOrganization) as { id?: string; _id?: string })
      : null;
    orgId = organization?.id ?? organization?._id ?? orgId;
  } catch {

  }

  const {
    data: orgData,
    isLoading,
    isError,
  } = useGetOnboardingOrganizationQuery(orgId, { skip: !orgId });
  const [updateHub, { isLoading: isUpdating }] = useUpdateHubMutation();

  const [activeHubId, setActiveHubId] = useState<string>("");
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number }>({
    lat: 12.9916,
    lng: 80.0984,
  });
  const [initialCoordinates, setInitialCoordinates] = useState<{ lat: number; lng: number }>({
    lat: 12.9916,
    lng: 80.0984,
  });
  const [isSearching, setIsSearching] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<OrganizationFormValues>({
    defaultValues: {
      orgName: "",
      branchName: "",
      hubCode: "",
      line1: "",
      city: "",
      state: "",
      postalCode: "",
      country: "India",
      timezone: "Asia/Kolkata",
      operatingHours: "06:00 - 22:00",
    },
  });

  useEffect(() => {
    if (!orgData?.data) return;

    const { organization, hubs } = orgData.data;

    if (organization?.name) {
      setValue("orgName", organization.name);
    }

    const primaryHub =
      hubs.find((h) => h.isPrimary) ||
      hubs.find((h) => h._id === organization?.primaryHubId) ||
      hubs[0];

    if (primaryHub) {
      setActiveHubId(primaryHub._id);
      setValue("branchName", primaryHub.name || "");
      setValue("hubCode", primaryHub.code || "");

      if (primaryHub.address) {
        setValue("line1", primaryHub.address.line1 || "");
        setValue("city", primaryHub.address.city || "");
        setValue("state", primaryHub.address.state || "");
        setValue("postalCode", primaryHub.address.postalCode || "");
        setValue("country", primaryHub.address.country || "India");
      }

      if (primaryHub.timezone) {
        setValue("timezone", primaryHub.timezone);
      }

      if (primaryHub.operatingHours) {
        setValue(
          "operatingHours",
          `${primaryHub.operatingHours.start} - ${primaryHub.operatingHours.end}`
        );
      }

      if (
        primaryHub.location?.coordinates &&
        primaryHub.location.coordinates.length === 2
      ) {
        const [lng, lat] = primaryHub.location.coordinates;
        setCoordinates({ lat, lng });
        setInitialCoordinates({ lat, lng });
      }
    }
  }, [orgData, setValue]);

  const handleSearchAddress = async () => {
    const query = [watch("line1"), watch("city"), watch("state"), watch("postalCode")]
      .filter(Boolean)
      .join(", ");

    if (!query) return;

    setIsSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          query
        )}&addressdetails=1&limit=1`
      );
      const results = await res.json();
      if (results && results.length > 0) {
        const item = results[0];
        const newLat = parseFloat(item.lat);
        const newLng = parseFloat(item.lon);

        setCoordinates({ lat: newLat, lng: newLng });

        if (item.address) {
          const road = item.address.road || item.address.suburb || item.address.neighbourhood;
          if (road) setValue("line1", road);
          const city = item.address.city || item.address.town || item.address.state_district;
          if (city) setValue("city", city);
          if (item.address.state) setValue("state", item.address.state);
          if (item.address.postcode) setValue("postalCode", item.address.postcode);
        }
      } else {
        toast.warn("Location not found on map. Drag the pin directly.");
      }
    } catch (err) {
      console.error("Geocoding failed:", err);
    } finally {
      setIsSearching(false);
    }
  };

  const handlePositionChange = useCallback(
    async (lat: number, lng: number) => {
      setCoordinates({ lat, lng });
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`
        );
        const data = await res.json();
        if (data?.address) {
          const road = data.address.road || data.address.suburb || data.address.neighbourhood;
          if (road) setValue("line1", road);
          const city = data.address.city || data.address.town || data.address.county;
          if (city) setValue("city", city);
          if (data.address.state) setValue("state", data.address.state);
          if (data.address.postcode) setValue("postalCode", data.address.postcode);
        }
      } catch (err) {
        console.error("Reverse geocoding error:", err);
      }
    },
    [setValue]
  );

  const handleResetToDbPin = () => {
    setCoordinates(initialCoordinates);
  };

  const renderField = (field: OrgFormFieldConfig) => {
    const fieldValue = watch(field.name);

    return (
      <div key={field.name} className={field.gridCol || "col-span-1"}>
        <Input
          label={field.label}
          type={field.type}
          autoComplete="off"
          placeholder={field.placeholder}
          required={field.mandatory}
          error={errors[field.name]?.message}
          value={fieldValue ?? ""}
          className={`bg-white text-slate-900 border-slate-300 ${
            field.uppercase ? "uppercase" : ""
          }`}
          {...register(field.name, {
            required: field.mandatory ? `${field.label} is required` : false,
          })}
        />
      </div>
    );
  };

  const onSubmit = async (data: OrganizationFormValues) => {
    const hoursParts = data.operatingHours.split("-").map((s) => s.trim());
    const operatingHours = {
      start: hoursParts[0] || "06:00",
      end: hoursParts[1] || "22:00",
    };

    const addressPayload: HubAddress = {
      line1: data.line1,
      city: data.city,
      state: data.state,
      country: data.country || "India",
      postalCode: data.postalCode,
    };

    const payload = {
      name: data.branchName,
      code: data.hubCode.toUpperCase(),
      address: addressPayload,
      location: {
        type: "Point" as const,
        coordinates: [coordinates.lng, coordinates.lat] as [number, number],
      },
      timezone: data.timezone,
      operatingHours,
    };

    try {
      if (activeHubId) {
        await updateHub({
          orgId,
          hubId: activeHubId,
          body: payload,
        }).unwrap();
      }
      handleTabChange("Fleet");
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to update hub data");
    }
  };

  if (!orgId) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-xs text-slate-600">
        Select an organization first, or set VITE_ORGANIZATION_ID to load its primary hub.
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-xs font-mono text-slate-500">
        Loading organization and primary hub details...
      </div>
    );
  }

  if (isError || !orgData?.data) {
    return (
      <div className="bg-white border border-red-200 rounded-2xl p-8 text-sm text-red-700" role="alert">
        Could not load organization and hub details. Check the API URL and organization access, then try again.
      </div>
    );
  }

  return (
    <div className="bg-primary-foreground border border-secondary-foreground rounded-2xl p-8 shadow-xs space-y-6">
      <ToastContainer autoClose={1500}/>
      <div>
        <h2 className="text-xl font-bold text-slate-900">Set up your organization</h2>
        <p className="text-xs text-slate-500 mt-1">
          Configure your primary operating entity, depot location, and regional dispatch schedule.
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {organizationFormConfig.primaryFields.map(renderField)}
        </div>

        <div className="space-y-3 pt-1">
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-slate-700">
              Depot Address (Street / Line 1) *
            </span>
            <span className="text-[11px] font-mono text-slate-500">
              GEOCODED: {coordinates.lat.toFixed(4)}° N, {coordinates.lng.toFixed(4)}° E ·{" "}
              <Button
                type="button"
                variant="modalbutton"
                onClick={handleResetToDbPin}
                className="text-dark underline font-medium bg-transparent border-none p-0 inline-block text-xs hover:bg-none"
                children="Reset to DB Pin"
              />
            </span>
          </div>

          <div className="flex gap-2">
            <div className="flex-1">
              <Input
                type="text"
                autoComplete="off"
                placeholder="Door No, Street or Area"
                error={errors.line1?.message}
                value={watch("line1") ?? ""}
                className="bg-white text-slate-900 border-slate-300"
                {...register("line1", { required: "Address line 1 is required" })}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              disabled={isSearching}
              onClick={handleSearchAddress}
              className="px-4 text-xs font-semibold flex items-center gap-1.5 border-slate-300 hover:bg-dark/90"
              icon={<IoSearchOutline size={14} />}
              children={isSearching ? "Locating..." : "Find"}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {organizationFormConfig.addressFields.map(renderField)}
          </div>
        </div>

        <div className="mt-4 border border-slate-200 rounded-2xl overflow-hidden h-[300px] relative shadow-inner">
          <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs border border-slate-200 px-3 py-1.5 rounded-lg text-[11px] text-slate-700 z-20 font-mono shadow-xs pointer-events-none">
            <span>Primary Depot Location ({watch("branchName") || "Kundrathur"})</span>
          </div>

          <div className="absolute bottom-3 left-3 bg-slate-900/85 text-white px-2.5 py-1 rounded-md text-[10px] font-mono z-20 pointer-events-none shadow-xs">
            EPSG:4326 · [Lng: {coordinates.lng.toFixed(4)}, Lat: {coordinates.lat.toFixed(4)}]
          </div>

          <DepotMap
            lat={coordinates.lat}
            lng={coordinates.lng}
            onPositionChange={handlePositionChange}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1.5">
              Operating timezone *
            </label>
            <Select
              {...register("timezone")}
              className="bg-white text-slate-900 border-slate-300"
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST, UTC+05:30)</option>
              <option value="Asia/Dubai">Asia/Dubai (GST, UTC+04:00)</option>
            </Select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Operating hours *
            </label>
            <Input
              type="text"
              autoComplete="off"
              placeholder="06:00 - 22:00"
              error={errors.operatingHours?.message}
              value={watch("operatingHours") ?? ""}
              className="bg-white text-slate-900 border-slate-300"
              {...register("operatingHours", { required: "Operating hours are required" })}
            />
          </div>
        </div>

        <div className="mt-8 flex justify-end items-center pt-6 border-t border-slate-100">
          <div className="flex items-center space-x-6">
            <span className="text-xs font-mono text-slate-400">Step 1 of 4</span>
            <Button
              type="submit"
              disabled={isUpdating}
              variant="primary"
              className="bg-blue-600 text-white px-7 py-2.5 rounded-xl text-xs font-bold hover:bg-blue-700 transition-colors shadow-xs flex items-center space-x-2"
              children={isUpdating ? "Saving..." : "Continue"}
              icon={<FaArrowRightLong/>}
            />
          </div>
        </div>
      </form>
    </div>
  );
}
