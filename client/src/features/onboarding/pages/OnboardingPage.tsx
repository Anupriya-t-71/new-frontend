import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Auth_Storage_Keys } from "@/features/auth/api/token";
import {
  useCreateFleetVehicleMutation,
  useDeactivateFleetVehicleMutation,
  useGetFleetConfigurationQuery,
  useGetFleetVehiclesQuery,
  useSaveFleetConfigurationMutation,
  type FleetConfiguration,
  type FleetScope,
  type FleetTier,
  type FleetVehicleInput,
  type TelematicsFeed,
  type VehicleBodyType,
} from "@/features/onboarding/api/FleetApi";
import OrganizationForm from "@/features/onboarding/components/OrganizationForm";
import FleetVehiclesStep from "@/features/onboarding/components/FleetVehiclesStep";
import UsersRolesStep from "@/features/onboarding/components/UsersRolesStep";
import OnboardingProgressSidebar from "@/features/onboarding/components/OnboardingProgressSidebar";
import { initialInvitees, onboardingSteps, type OnboardingInvitee } from "@/features/onboarding/onboardingData";
import { Input, Button, Select } from "@routeiq/ui";
import { BsShieldCheck } from "react-icons/bs";
import Rbac from "@/features/onboarding/components/Rbac";
import { toast, ToastContainer } from "react-toastify";
interface FleetScopeWithHub extends FleetScope {
  hubName?: string;
}
const readFleetScope = (): FleetScopeWithHub | null => {
  try {
    const organization = JSON.parse(
      localStorage.getItem(Auth_Storage_Keys.ORGANIZATION) ?? "null",
    ) as { id?: string; _id?: string } | null;
    const hub = JSON.parse(localStorage.getItem(Auth_Storage_Keys.OPERATIONAL_HUB) ?? "null") as {
      id?: string;
      _id?: string;
      organizationId?: string;
      name?: string;
    } | null;
    const organizationId = hub?.organizationId ?? organization?.id ?? organization?._id;
    const hubId = hub?.id ?? hub?._id;
    return organizationId && hubId ? { organizationId, hubId, hubName: hub?.name } : null;
  } catch {
    return null;
  }
};
const bodyTypeApi: Record<string, VehicleBodyType> = {
  "Dry Van": "dry_van",
  Refrigerated: "refrigerated",
  "Open Body": "open_body",
  Flatbed: "flatbed",
};
const bodyTypeLabel: Record<VehicleBodyType, string> = {
  dry_van: "Dry Van",
  refrigerated: "Refrigerated",
  open_body: "Open Body",
  flatbed: "Flatbed",
  tanker: "Tanker",
  other: "Other",
};
const telematicsApi: Record<string, TelematicsFeed> = {
  "ACTIVE GPS": "active_gps",
  "OBD-II": "obd_ii",
  CELLULAR: "none",
};
const tierApi: Record<string, FleetTier> = {
  "20-35 Vehicles": "20-35",
  "36-50 Vehicles": "36-50",
  "Custom Fleet": "custom",
};
const tierLabel: Record<FleetTier, string> = {
  "20-35": "20-35 Vehicles",
  "36-50": "36-50 Vehicles",
  custom: "Custom Fleet",
};
const apiErrorMessage = (error: unknown, fallback: string) => {
  if (typeof error === "object" && error !== null && "data" in error) {
    const data = (error as { data?: { message?: string; error?: string } }).data;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
  }
  return error instanceof Error ? error.message : fallback;
};
const vehicleInput = (vehicle: {
  regPlate: string;
  model: string;
  payload: string;
  bodyType: string;
  telematics: string;
}): FleetVehicleInput | null => {
  const capacity = vehicle.payload.trim().match(/^(\d+(?:\.\d+)?)\s*(kg|tons?|t)?$/i);
  const bodyType = bodyTypeApi[vehicle.bodyType];
  const telematicsFeed = telematicsApi[vehicle.telematics];
  if (!capacity || !bodyType || !telematicsFeed) return null;
  return {
    registrationPlate: vehicle.regPlate.trim().toUpperCase(),
    model: vehicle.model.trim(),
    payloadCapacity: {
      value: Number(capacity[1]),
      unit: capacity[2]?.toLowerCase() === "kg" ? "kg" : "ton",
    },
    bodyType,
    telematicsFeed,
  };
};

export default function OnboardingPage() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"Profile" | "Fleet" | "Territories" | "Integrations"|"Rbac">(
    "Profile",
  );
  const isCompleted = pathname === "/auth/onboarding/integrations";
  const activeStepIndex =
    activeTab === "Integrations"
      ? 2
      : Math.max(
        0,
        onboardingSteps.findIndex((step) => step.key === activeTab),
      );
  // const currentStep = onboardingSteps[activeStepIndex];

  useEffect(() => {
    const routeStep = onboardingSteps.find((step) => step.route === pathname);
    if (routeStep) setActiveTab(routeStep.key);
    else if (pathname === "/auth/onboarding/integrations") setActiveTab("Integrations");
  }, [pathname]);
  const [fleetScope] = useState<FleetScopeWithHub | null>(readFleetScope);
  const fleetScopeArg: FleetScope = fleetScope ?? { organizationId: "", hubId: "" };
  const [selectedFleetTier, setSelectedFleetTier] = useState("20-35 Vehicles");
  const [autoSyncTelematics, setAutoSyncTelematics] = useState(true);
  const [constraints, setConstraints] = useState({
    maxStops: "44",
    startOrigin: (fleetScope?.hubName ?? "Primary hub") + " depot",
    serviceBuffer: "15",
  });
  const [fleetError, setFleetError] = useState<string | null>(null);
  const [isVehicleSaving, setIsVehicleSaving] = useState(false);
  const {
    data: vehicleRecords = [],
    isLoading: isVehiclesLoading,
    error: vehicleQueryError,
  } = useGetFleetVehiclesQuery(fleetScopeArg, { skip: !fleetScope });
  const {
    data: fleetConfiguration,
    isSuccess: isConfigurationLoaded,
    error: configurationQueryError,
  } = useGetFleetConfigurationQuery(fleetScopeArg, { skip: !fleetScope });
  const [createFleetVehicle] = useCreateFleetVehicleMutation();
  const [deactivateFleetVehicle] = useDeactivateFleetVehicleMutation();
  const [saveFleetConfiguration, { isLoading: isSavingConfiguration }] =
    useSaveFleetConfigurationMutation();
  const vehicles = vehicleRecords.map((vehicle) => ({
    id: vehicle._id,
    regPlate: vehicle.registrationPlate,
    model:
      vehicle.model +
      " (" +
      vehicle.payloadCapacity.value +
      " " +
      (vehicle.payloadCapacity.unit === "ton" ? "Ton" : "kg") +
      ")",
    bodyType: bodyTypeLabel[vehicle.bodyType],
    telematics:
      vehicle.telematicsFeed === "active_gps"
        ? "((•)) ACTIVE GPS"
        : vehicle.telematicsFeed === "obd_ii"
          ? "III OBD-II"
          : "CELLULAR",
  }));
  useEffect(() => {
    if (!isConfigurationLoaded || !fleetConfiguration) return;
    setSelectedFleetTier(tierLabel[fleetConfiguration.fleetTier]);
    setConstraints({
      maxStops: String(fleetConfiguration.maxStopsPerRoute),
      startOrigin: fleetConfiguration.defaultStartOrigin,
      serviceBuffer: String(fleetConfiguration.serviceDurationBufferMinutes),
    });
    setAutoSyncTelematics(fleetConfiguration.autoSyncTelematics);
  }, [fleetConfiguration, isConfigurationLoaded]);
  const [isAddVehicleModalOpen, setIsAddVehicleModalOpen] = useState(false);
  const [newVehicle, setNewVehicle] = useState({
    regPlate: "MH-04-EX-7821",
    model: "Tata Ace Gold",
    payload: "1.0 Ton",
    bodyType: "Dry Van",
    telematics: "ACTIVE GPS",
  });
  const [invitees, setInvitees] = useState<OnboardingInvitee[]>(() =>
    initialInvitees.map((invitee) => ({ ...invitee })),
  );

  const saveConfiguration = async () => {
    if (!fleetScope) {
      setFleetError("Select an organization and hub before configuring fleet.");
      return false;
    }
    const maxStopsPerRoute = Number(constraints.maxStops);
    const serviceDurationBufferMinutes = Number(constraints.serviceBuffer);
    const fleetTier = tierApi[selectedFleetTier];
    if (
      !fleetTier ||
      !Number.isInteger(maxStopsPerRoute) ||
      maxStopsPerRoute < 1 ||
      !Number.isInteger(serviceDurationBufferMinutes) ||
      serviceDurationBufferMinutes < 0 ||
      !constraints.startOrigin.trim()
    ) {
      setFleetError("Enter valid fleet and dispatch settings.");
      return false;
    }
    const configuration: FleetConfiguration = {
      fleetTier,
      maxStopsPerRoute,
      defaultStartOrigin: constraints.startOrigin.trim(),
      serviceDurationBufferMinutes,
      autoSyncTelematics,
    };
    setFleetError(null);
    try {
      await saveFleetConfiguration({ scope: fleetScope, configuration }).unwrap();
      return true;
    } catch (error) {
      setFleetError(apiErrorMessage(error, "Unable to save fleet configuration."));
      return false;
    }
  };
  const handleTabChange = async (tab: "Profile" | "Fleet" | "Territories" | "Integrations"|"Rbac") => {
    if (activeTab === "Fleet" && tab !== "Fleet" && !(await saveConfiguration())) return;
    const step = onboardingSteps.find((item) => item.key === tab);
    navigate(step?.route ?? "/auth/onboarding/integrations");
  };
  const handleSaveNewVehicle = async () => {
    if (!fleetScope) {
      setFleetError("Select an organization and hub before adding vehicles.");
      return;
    }
    const vehicle = vehicleInput(newVehicle);
    if (
      !newVehicle.regPlate.trim() ||
      !newVehicle.model.trim() ||
      !vehicle ||
      vehicle.payloadCapacity.value <= 0
    ) {
      setFleetError("Enter valid vehicle details.");
      return;
    }
    setFleetError(null);
    setIsVehicleSaving(true);
    try {
      await createFleetVehicle({ scope: fleetScope, vehicle }).unwrap();
      setIsAddVehicleModalOpen(false);
    } catch (error) {
      setFleetError(apiErrorMessage(error, "Unable to save vehicle."));
    } finally {
      setIsVehicleSaving(false);
    }
  };
  const handleRemoveVehicle = async (vehicleId: string) => {
    if (!fleetScope) return;
    setFleetError(null);
    try {
      await deactivateFleetVehicle({ scope: fleetScope, vehicleId }).unwrap();
    } catch (error) {
      setFleetError(apiErrorMessage(error, "Unable to remove vehicle."));
    }
  };
  const handleDownloadManifest = () => {
    const configData = {
      constraints,
      fleetCount: vehicles.length,
      vehicles,
      invitees,
      timestamp: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(configData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "routeiq-manifest.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const onSubmitDashboard = async () =>{
    toast.success("Redirecting to RouteIQ Operations Dashboard...", {
      autoClose: 1200,
      onClose: () => {
        navigate("/app/dashboard", {
        });
      },
    });
  };
  return (
    <div className="w-full min-h-screen bg-slate-100 text-slate-800 flex flex-col font-sans relative">
      <ToastContainer autoClose={1200}/>
      <div className="bg-white border-b border-slate-200 px-8 py-3 flex items-center justify-between text-xs text-slate-500 font-mono tracking-wider shadow-2xs sticky top-0 z-30">
        <div className="flex items-center space-x-2">
          <span className="text-blue-600 font-semibold">PHASE 01</span>
          <span>/</span>
          <span className="text-blue-600 font-semibold">INFRASTRUCTURE CALIBRATION</span>
          <span>/</span>
          <span className="text-blue-600 font-semibold">
            {isCompleted ? (
              "SYSTEM STATE: READY TO INITIALIZE"
            ) : (
              <>
                {activeTab === "Profile" && "ENTITY & HUB PROVISIONING"}
                {activeTab === "Fleet" && "FLEET & VEHICLE CONFIGURATION"}
                {activeTab === "Territories" && "USERS & ROLES PROVISIONING"}
                {activeTab === "Integrations" && "API & TELEMATICS SETUP"}
                {activeTab === "Rbac" && "Roles & Permissions"}

              </>
            )}
          </span>
        </div>

        <div className="flex items-center space-x-2">
          {!isCompleted && (
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          )}
          <span className="text-blue-600 font-semibold">
            {isCompleted ? "NODE-ID: BOM-WEST-9821" : "AUTOSAVE: READY"}
          </span>
        </div>
      </div>

      <main
        className={`flex-1 ${isCompleted ? "max-w-full" : "max-w-[1600px]"
          } w-full mx-auto p-8 flex ${isCompleted ? "items-center justify-center" : ""}`}
      >
        {isCompleted ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-md max-w-2xl w-full space-y-6 text-center">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto text-xl border border-blue-100">
                  <BsShieldCheck size={24} color="blue" />
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    Organization onboarding complete
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    RouteIQ dispatch engine is primed and parameterized for Shree Freight Logistics
                    Pvt Ltd.
                  </p>
                </div>

                <div className="border border-slate-200 rounded-xl p-5 text-left space-y-4 bg-slate-50/50">
                  <div className="flex justify-between items-center pb-3 border-b border-slate-200 text-xs font-mono">
                    <span className="text-slate-500 font-bold uppercase">DEPLOYMENT AUDIT LOG</span>
                    <span className="text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded border border-blue-100 font-bold">
                      VALIDATED
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-slate-400 font-mono block">PRIMARY DISPATCH HUB</span>
                      <span className="font-semibold text-slate-800">
                        Bhiwandi Central Hub (Mankoli Naka, Maharashtra)
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-slate-400 font-mono block">COORDINATES</span>
                      <span className="font-semibold text-slate-800">19.2967° N, 73.0631° E</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs pt-2 border-t border-slate-100">
                    <div>
                      <span className="text-slate-400 font-mono block">FLEET ASSIGNED</span>
                      <span className="font-semibold text-slate-800">
                        {vehicles.length + 22} Commercial Vehicles calibrated for dynamic routing
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-slate-400 font-mono block">TELEMATICS STATUS</span>
                      <span className="font-semibold text-emerald-600">LCV & MHCV READY</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs pt-2 border-t border-slate-100">
                    <div>
                      <span className="text-slate-400 font-mono block">SHIFT WINDOW & TEAM</span>
                      <span className="font-semibold text-slate-800">
                        Operating 06:00 - 22:00 IST · {invitees.length} Dispatch Controllers Active
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-slate-400 font-mono block">TIMEZONE</span>
                      <span className="font-semibold text-slate-800">UTC+05:30</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs pt-2 border-t border-slate-100">
                    <div>
                      <span className="text-slate-400 font-mono block">ENGINE PIPELINE</span>
                      <span className="font-semibold text-slate-800">
                        Route Engine Live-Ready for order batch manifest ingest
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-slate-400 font-mono block">LATENCY</span>
                      <span className="font-semibold text-slate-800">18ms</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    type="button"
                    variant="primary"
                    onClick={onSubmitDashboard}
                    className="w-full bg-blue-600 text-white py-3 rounded-xl text-xs font-bold hover:bg-blue-700 transition-colors shadow-xs cursor-pointer flex items-center justify-center space-x-2 border-none"
                  >
                    <span>Enter Operations Dashboard</span>
                    <span>➔</span>
                  </Button>
                </div>

                <div className="flex justify-center space-x-6 text-xs text-blue-600 pt-2 font-medium">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleDownloadManifest}
                    className="hover:underline cursor-pointer bg-transparent border-none p-0 text-blue-600 shadow-none"
                  >
                    📥 Download Configuration Manifest (JSON)
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => alert("Opening telematics setup review...")}
                    className="hover:underline cursor-pointer bg-transparent border-none p-0 text-blue-600 shadow-none"
                  >
                    Review Telematics Setup
                  </Button>
                </div>

                <div className="flex justify-between items-center text-[11px] text-slate-400 pt-4 border-t border-slate-100 font-mono">
                  <span>SECURITY: TLS 1.3</span>
                  <span>ZONE: INDIA WEST 1</span>
                  <span>GATEWAY: NOMINAL</span>
                </div>
              </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
            <OnboardingProgressSidebar
              activeStepIndex={activeStepIndex}
              vehicleCount={vehicles.length}
              onStepChange={handleTabChange}
              isCompleted={isCompleted}
            />

            <section className="lg:col-span-8">
              {activeTab === "Profile" && <OrganizationForm handleTabChange={handleTabChange} />}
              {activeTab === "Fleet" && (
                <FleetVehiclesStep
                  vehicles={vehicles}
                  onRemoveVehicle={(vehicleId) => void handleRemoveVehicle(vehicleId)}
                  isLoading={isVehiclesLoading}
                  error={
                    fleetError ??
                    (vehicleQueryError || configurationQueryError
                      ? apiErrorMessage(
                        vehicleQueryError ?? configurationQueryError,
                        "Unable to load fleet data.",
                      )
                      : null)
                  }
                  isSavingConfiguration={isSavingConfiguration}
                  selectedFleetTier={selectedFleetTier}
                  setSelectedFleetTier={setSelectedFleetTier}
                  constraints={constraints}
                  setConstraints={setConstraints}
                  autoSyncTelematics={autoSyncTelematics}
                  setAutoSyncTelematics={setAutoSyncTelematics}
                  onAddVehicle={() => setIsAddVehicleModalOpen(true)}
                  onBack={() => handleTabChange("Profile")}
                  onContinue={() => void handleTabChange("Territories")}
                />
              )}
              {activeTab === "Territories" && (
                <UsersRolesStep
                  invitees={invitees}
                  setInvitees={setInvitees}
                  onBack={() => handleTabChange("Fleet")}
                  onContinue={() => handleTabChange("Rbac")}
                />
              )}
              {activeTab === "Rbac" && (
                <Rbac
                  // invitees={invitees}
                  // setInvitees={setInvitees}
                  // onBack={() => handleTabChange("Fleet")}
                  // onContinue={() => handleTabChange("Integrations")}
                />
              )}
            </section>
          </div>
        )}
      </main>

      {isAddVehicleModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 space-y-5 border border-slate-200">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Add Starter Vehicle</h3>

              <Button
                type="button"
                variant="ghost"
                onClick={() => setIsAddVehicleModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer bg-transparent border-none shadow-none p-0"
              >
                ✕
              </Button>
            </div>

            <div className="space-y-4">
              {fleetError && (
                <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                  {fleetError}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Registration Plate
                </label>

                <Input
                  type="text"
                  value={newVehicle.regPlate}
                  onChange={(e) =>
                    setNewVehicle({
                      ...newVehicle,
                      regPlate: e.target.value,
                    })
                  }
                  className="bg-white text-slate-900 border-slate-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Model</label>

                  <Input
                    type="text"
                    value={newVehicle.model}
                    onChange={(e) =>
                      setNewVehicle({
                        ...newVehicle,
                        model: e.target.value,
                      })
                    }
                    className="bg-white text-slate-900 border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Payload Capacity
                  </label>

                  <Input
                    type="text"
                    value={newVehicle.payload}
                    onChange={(e) =>
                      setNewVehicle({
                        ...newVehicle,
                        payload: e.target.value,
                      })
                    }
                    className="bg-white text-slate-900 border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Body Type
                  </label>

                  <Select
                    value={newVehicle.bodyType}
                    onChange={(e) =>
                      setNewVehicle({
                        ...newVehicle,
                        bodyType: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                  >
                    <option value="Dry Van">Dry Van</option>
                    <option value="Refrigerated">Refrigerated</option>
                    <option value="Open Body">Open Body</option>
                    <option value="Flatbed">Flatbed</option>
                  </Select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Telematics Feed
                  </label>

                  <Select
                    value={newVehicle.telematics}
                    onChange={(e) =>
                      setNewVehicle({
                        ...newVehicle,
                        telematics: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                  >
                    <option value="ACTIVE GPS">ACTIVE GPS</option>
                    <option value="OBD-II">OBD-II</option>
                    <option value="CELLULAR">CELLULAR</option>
                  </Select>
                </div>
              </div>
            </div>

            <div className="flex justify-end items-center space-x-3 pt-4 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddVehicleModalOpen(false)}
                className="bg-slate-100 text-slate-700 hover:bg-slate-200 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer border-none shadow-none"
              >
                Cancel
              </Button>

              <Button
                type="button"
                variant="primary"
                onClick={() => void handleSaveNewVehicle()}
                className="bg-blue-600 text-white hover:bg-blue-700 px-5 py-2 rounded-xl text-xs font-bold cursor-pointer shadow-xs border-none"
              >
                {isVehicleSaving ? "Saving..." : "Save Vehicle"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}