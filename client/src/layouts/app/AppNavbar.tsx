import { useState, useRef, useEffect, useCallback } from "react";
import { LuCompass, LuMenu } from "react-icons/lu";
import { clearUser } from "@/features/auth/slices/authSlice";
import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import { useNavigate } from "react-router-dom";
import { HiOutlineBuildingOffice2 } from "react-icons/hi2";
import { Button, Filter } from "@routeiq/ui";
import { MdKeyboardArrowDown, MdKeyboardArrowUp } from "react-icons/md";
import { GoClock, GoBell } from "react-icons/go";
import { IoIosPause } from "react-icons/io";
import { CiPlay1 } from "react-icons/ci";
import { BsStars } from "react-icons/bs";
import { FiLogOut } from "react-icons/fi";
import { toast, ToastContainer } from "react-toastify";
import { LuShieldCheck } from "react-icons/lu";
import { HubSelectorModal } from "@/layouts/app/components/HubSelectorModal";
import type { HubItem } from "@/layouts/app/components/hubList";
import { useLazyGetOrganizationQuery, useSelectOperationalHubMutation, type HubRecord, } from "@/features/auth/api/authApi";
import { Auth_Storage_Keys, clearAuthStorage, setAuthTokens } from "@/features/auth/api/token";

const readOrganizationId = (): string => {
  try {
    const organization = JSON.parse(localStorage.getItem(Auth_Storage_Keys.ORGANIZATION) ?? "null") as
      | { id?: string; _id?: string }
      | null;
    const operationalHub = JSON.parse(localStorage.getItem(Auth_Storage_Keys.OPERATIONAL_HUB) ?? "null") as
      | { organizationId?: string }
      | null;
    return operationalHub?.organizationId ?? organization?.id ?? organization?._id ?? "";
  } catch {
    return "";
  }
};

const readSavedHub = (): HubItem | null => {
  try {
    const hub = JSON.parse(localStorage.getItem(Auth_Storage_Keys.OPERATIONAL_HUB) ?? "null") as
      | { id?: string; _id?: string; name?: string; code?: string; isPrimary?: boolean }
      | null;
    if (!hub?.name || !hub.code) return null;
    return {
      id: hub.id ?? hub._id ?? "",
      code: hub.code,
      name: hub.name,
      address: "",
      isPrimary: hub.isPrimary,
    };
  } catch {
    return null;
  }
};

const mapHubRecord = (hub: HubRecord): HubItem => ({
  id: hub._id ?? hub.id ?? "",
  code: hub.code,
  name: hub.name,
  address: [
    hub.address?.line1,
    hub.address?.line2,
    hub.address?.city,
    hub.address?.state,
    hub.address?.postalCode,
  ].filter(Boolean).join(", ") || "Address not provided",
  zone: [hub.address?.city, hub.address?.state].filter(Boolean).join(", ") || undefined,
  isPrimary: hub.isPrimary,
  isActive: hub.status !== "inactive",
});

const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (typeof error === "object" && error !== null && "data" in error) {
    const data = (error as { data?: { message?: string; error?: string } }).data;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
  }
  return error instanceof Error ? error.message : fallback;
};
interface RoleOption {
  id: string;
  label: string;
}

const availableRoles: RoleOption[] = [
  { id: "dispatcher", label: "Dispatcher" },
  { id: "fleet-manager", label: "Fleet Manager" },
  { id: "operations-admin", label: "Operations Admin" },
  { id: "driver-supervisor", label: "Driver Supervisor" },
];

const getRoleId = (roleName?: string): string => {
  const normalizedRoleName = roleName?.trim().toLowerCase();
  return availableRoles.find(
    (role) => role.id === normalizedRoleName || role.label.toLowerCase() === normalizedRoleName,
  )?.id ?? availableRoles[0].id;
};

export default function AppNavbar() {
  const [isLiveGps, setIsLiveGps] = useState<boolean>(true);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isTabMenuOpen, setIsTabMenuOpen] = useState<boolean>(false);
  const [isHubModalOpen, setIsHubModalOpen] = useState(false);
  const [organizationId] = useState(readOrganizationId);
  const [currentHub, setCurrentHub] = useState<HubItem | null>(readSavedHub);
  const [hubs, setHubs] = useState<HubItem[]>([]);
  const [isHubLoading, setIsHubLoading] = useState(false);
  const [hubLoadError, setHubLoadError] = useState<string | null>(null);
  const [selectingHubId, setSelectingHubId] = useState<string | null>(null);
  const [loadOrganization] = useLazyGetOrganizationQuery();
  const [selectOperationalHub] = useSelectOperationalHubMutation();

  const menuRef = useRef<HTMLDivElement>(null);
  const tabMenuRef = useRef<HTMLDivElement>(null);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const [selectedRole, setSelectedRole] = useState(() => getRoleId(user?.role));

  useEffect(() => {
    setSelectedRole(getRoleId(user?.role));
  }, [user?.role]);

  const loadHubs = useCallback(async () => {
    if (!organizationId) {
      setHubs([]);
      setHubLoadError("No organization is selected for this session.");
      return;
    }

    setIsHubLoading(true);
    setHubLoadError(null);
    try {
      const details = await loadOrganization(organizationId).unwrap();
      const activeHubs = details.hubs
        .filter((hub) => hub.status !== "inactive")
        .map(mapHubRecord)
        .filter((hub) => hub.id);
      setHubs(activeHubs);

      const savedHubId = readSavedHub()?.id;
      setCurrentHub(
        activeHubs.find((hub) => hub.id === savedHubId) ??
          activeHubs.find((hub) => hub.isPrimary) ??
          activeHubs[0] ??
          null,
      );
      if (activeHubs.length === 0) setHubLoadError("No active hubs are available.");
    } catch (error) {
      setHubLoadError(getApiErrorMessage(error, "Unable to load hubs."));
    } finally {
      setIsHubLoading(false);
    }
  }, [loadOrganization, organizationId]);

  useEffect(() => {
    void loadHubs();
  }, [loadHubs]);

  const handleSelectHub = async (hub: HubItem) => {
    if (!organizationId || !hub.id) {
      toast.error("This hub cannot be selected. Please reload and try again.");
      return;
    }

    setSelectingHubId(hub.id);
    try {
      const response = await selectOperationalHub({ organizationId, hubId: hub.id }).unwrap();
      setAuthTokens(response.accessToken);
      localStorage.setItem(
        Auth_Storage_Keys.OPERATIONAL_HUB,
        JSON.stringify(response.operationalHub),
      );
      setCurrentHub(hub);
      setIsHubModalOpen(false);
      toast.success(`${hub.name} selected`);
    } catch (error) {
      toast.error(getApiErrorMessage(error, `Unable to select ${hub.name}.`));
    } finally {
      setSelectingHubId(null);
    }
  };

  const userName = user?.name || "Vikramaditya Rao";
  const userEmail = user?.email || "vikram.rao@routeiq.internal";
  const activeRoleLabel = availableRoles.find((role) => role.id === selectedRole)?.label ?? user?.role ?? "Dispatcher";

  function handleLogout() {
    toast.warning("User Logout successfully...", {
      autoClose: 1200,
      onClose: () => {
        clearAuthStorage();
        dispatch(clearUser());
          navigate("/auth/login", { replace: true });
        }
    });
  };

  const displayName = user?.name || "Vikramaditya Rao";
  const displayRole = activeRoleLabel;
  const userInitials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleToggleLiveGps = () => {
    const nextState = !isLiveGps;
    setIsLiveGps(nextState);
    if (nextState) {
      toast.success("Live Telemetry Active", { toastId: "live-active" });
    } else {
      toast.warn("Live GPS Temporarily Paused.", { toastId: "live-paused" });
    }
  };

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (menuRef.current && !menuRef.current.contains(target)) {
        setIsOpen(false);
      }
      if (tabMenuRef.current && !tabMenuRef.current.contains(target)) {
        setIsTabMenuOpen(false);
      }
    };

    if (isOpen || isTabMenuOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isOpen, isTabMenuOpen]);

  return (
    <>
      <ToastContainer autoClose={3000} />
      <header className="h-16 w-full bg-primary-foreground border-b border-secondary-foreground/80 px-3 sm:px-4 lg:px-6 flex items-center justify-between gap-2 lg:gap-3 shrink-0 relative z-30">
        
        <div className="flex items-center gap-2 lg:gap-3 shrink-0">
          <div className="flex items-center gap-2 lg:gap-2.5 pr-1 lg:pr-2">
            <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shadow-sm shadow-primary-500/30 shrink-0">
              <LuCompass size={18} />
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="text-xs lg:text-sm font-bold text-dark tracking-tight">
                  RouteIQ
                </span>
                <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-primary/10 text-primary border border-primary/40">
                  ENTERPRISE
                </span>
              </div>
              <p className="text-[10px] font-medium text-border/50">
                Logistics Intelligence
              </p>
            </div>
            <div className="h-6 w-px bg-secondary-foreground mx-0.5" />
          </div>

        <div onClick={() => setIsHubModalOpen(true)} className="hidden relative lg:flex items-center gap-2 px-2.5 xl:px-3 py-1.5 rounded-xl border border-secondary-foreground/50 hover:border-secondary-foreground/80 bg-secondary-foreground/20 hover:bg-secondary-foreground/50 cursor-pointer transition-all lg:w-50 xl:w-55"
        >
          <HiOutlineBuildingOffice2 className="text-dark/50 w-4 h-4 shrink-0" />
          <div className="text-left leading-none">
            <p className="text-xs font-bold text-dark">
              {currentHub?.name ?? "Select hub"}
            </p>
            <p className="text-[10px] font-medium text-dark/50 mt-0.5">
              {[currentHub?.code, currentHub?.zone].filter(Boolean).join(" • ").slice(0, 24)}
            </p>
          </div>
          <span className="text-dark/50 ml-1 absolute right-3">
            <MdKeyboardArrowDown size={16} />
          </span>
        </div>

        <HubSelectorModal
          isOpen={isHubModalOpen}
          onClose={() => setIsHubModalOpen(false)}
          selectedHubId={currentHub?.id ?? ""}
          onSelectHub={handleSelectHub}
          customHubs={hubs}
          isLoading={isHubLoading}
          loadError={hubLoadError}
          selectingHubId={selectingHubId}
          onRetry={() => void loadHubs()}
        />

          <div className="hidden text-border/80 xl:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-secondary-foreground/50 hover:border-secondary-foreground/80 bg-secondary-foreground/20 hover:bg-secondary-foreground/50 text-xs font-semibold">
            <GoClock className="w-3.5 h-3.5 shrink-0" />
            <span>Shift A (06:00 - 14:00)</span>
          </div>
        </div>

        <div>
          <Filter
            // searchInput={search}
            placeholder="Search order, plates..."
            // handleInputChange={handleSearch}
            filterClassname="border border-foreground-secondary rounded-lg"
          />
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-3 shrink-0">
          <div className="hidden lg:flex items-center gap-2 lg:gap-2.5">
            <div onClick={handleToggleLiveGps} className={`flex items-center gap-1.5 xl:gap-2 px-2.5 xl:px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer shadow-2xs select-none ${
                isLiveGps
                  ? "bg-success/10 hover:bg-success/40 border-success/60 text-success"
                  : "bg-secondary-foreground/50 hover:bg-secondary-foreground/70 border-secondary-foreground text-dark/60"
              }`}>
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  isLiveGps ? "bg-success animate-pulse" : "bg-dark/40"
                }`}
              />
              {isLiveGps ? (
                <span className="flex items-center gap-1 whitespace-nowrap">
                  Live GPS <IoIosPause size={14} className="text-success" />
                </span>
              ) : (
                <span className="flex items-center gap-1 whitespace-nowrap">
                  Resume <CiPlay1 size={14} className="text-dark/60 font-bold" />
                </span>
              )}
            </div>

            <Button
              type="button"
              variant="modalbutton"
              className="flex items-center gap-1.5 xl:px-3 py-1.5 rounded-xl bg-primary-foreground hover:bg-secondary-foreground/10 hover:border hover:border-secondary-foreground/50 text-dark/60 text-xs font-semibold whitespace-nowrap"
              icon={<BsStars className="text-primary w-3.5 h-3.5" />}
              children="Setup Wizard"
            />

            <div className="relative cursor-pointer p-1 rounded-xl text-dark/60 hover:bg-secondary-foreground/20 transition">
              <Button
                icon={<GoBell size={18} />}
                variant="modalbutton"
                type="button"
              />
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-destructive text-primary-foreground text-[9px] font-extrabold flex items-center justify-center leading-none">
                0
              </span>
            </div>
            <div className="h-6 w-px bg-secondary-foreground mx-0.5" />
          </div>

          <div className="lg:hidden relative" ref={tabMenuRef}>
            <Button
              type="button"
              onClick={() => setIsTabMenuOpen((prev) => !prev)}
              className="flex items-center justify-center w-9 h-9 rounded-xl border border-secondary-foreground bg-secondary-foreground/50 text-dark hover:bg-secondary-foreground/70 cursor-pointer"
              title="Operations Menu"
              icon={<LuMenu size={18} />}
            />
            {isTabMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-primary-foreground border border-secondary-foreground shadow-2xl p-3 space-y-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between pb-2 border-b border-secondary-foreground">
                  <span className="text-[11px] font-bold text-dark/60 uppercase tracking-wider">
                    Quick Operations
                  </span>
                  <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                </div>

              <div onClick={() => { 
                  setIsTabMenuOpen(false);
                  setIsHubModalOpen(true);
                }}
                className="relative flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-secondary-foreground bg-secondary-foreground/20 cursor-pointer transition-all" >
                <HiOutlineBuildingOffice2 className="text-dark/50 w-4 h-4 shrink-0" />
                <div className="text-left leading-none">
                  <p className="text-xs font-bold text-dark">
                    {currentHub?.name ?? "Select hub"}
                  </p>
                  <p className="text-[10px] font-medium text-dark/50 mt-0.5">
                    {[currentHub?.code, currentHub?.zone].filter(Boolean).join(" . ")}
                  </p>
                </div>
                <span className="text-dark/50 ml-1 absolute right-2">
                  <MdKeyboardArrowDown size={16} />
                </span>
              </div>

                <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-secondary-foreground/20 border border-secondary-foreground text-dark/60 text-xs font-medium">
                  <GoClock className="w-3.5 h-3.5 text-dark/60" />
                  <span>Shift A (06:00 - 14:00)</span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div onClick={handleToggleLiveGps} className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                      isLiveGps
                        ? "bg-success/10 hover:bg-success/40 border-success/60 text-success"
                        : "bg-secondary-foreground/50 hover:bg-secondary-foreground/70 border-secondary-foreground text-dark/60"
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${isLiveGps ? "bg-emerald-500" : "bg-dark/60"} `} />
                    <span>{isLiveGps ? "Live GPS" : "Resume GPS"}</span>
                  </div>

                  <Button
                    type="button"
                    className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl bg-primary-foreground border border-secondary-foreground text-dark/70 text-xs font-semibold hover:bg-secondary-foreground/30"
                    icon={<BsStars className="text-primary" size={14} />}
                    children={"Wizard"}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="relative" ref={menuRef}>
            <div onClick={() => setIsOpen((prev) => !prev)} className="flex items-center gap-2 p-1 sm:pr-2 rounded-xl hover:bg-secondary-foreground/20 cursor-pointer transition-all select-none"
            >
              <div className="w-8 h-8 rounded-full bg-background text-primary-foreground font-bold flex items-center justify-center text-xs shrink-0 shadow-sm">
                {userInitials}
              </div>
              <div className="hidden md:block text-left leading-none">
                <p className="text-xs font-bold text-dark leading-tight">
                  {displayName}
                </p>
                <p className="text-[10px] text-dark/50 font-medium mt-0.5">
                  {displayRole}
                </p>
              </div>
              <span className="text-dark/50 hidden sm:inline-block">
                {isOpen ? <MdKeyboardArrowUp size={16} /> : <MdKeyboardArrowDown size={16} />}
              </span>
            </div>

            {isOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-primary-foreground border border-secondary-foreground shadow-2xl z-50 overflow-hidden text-xs text-dark animate-in fade-in duration-150">
                <div className="p-3.5 border-b border-secondary-foreground bg-secondary-foreground/20">
                  <h4 className="font-bold text-dark text-sm leading-tight capitalize">
                    {userName}
                  </h4>
                  <p className="text-[11px] text-dark/50 mt-0.5 truncate">
                    {userEmail}
                  </p>
                  <span className="inline-block mt-2 px-2 py-0.5 rounded-md text-[10px] font-bold bg-primary/10 text-primary border border-primary/20">
                    {activeRoleLabel}
                  </span>
                </div>

                <div className="py-2 px-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-dark/50 px-2 py-1">
                    Switch Active Role
                  </p>
                  <div className="space-y-0.5 mt-1">
                    {availableRoles.map((role) => {
                      const isCurrent = selectedRole === role.id;
                      return (
                        <div
                          key={role.id}
                          onClick={() => {
                            setSelectedRole(role.id);
                            setIsOpen(false);
                            toast.success(`${role.label} role selected`);
                          }}
                          className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left transition-colors ${
                            isCurrent
                              ? "bg-info/20 text-primary0 font-bold hover:bg-blue-100/70"
                              : "text-dark/50 hover:bg-secondary-foreground/10 hover:text-dark/70"
                          }`}
                        >
                          <span className="text-left">{role.label}</span>
                          {isCurrent && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary"/>}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-secondary-foreground p-1.5 space-y-0.5">
                  <Button
                    type="button"
                    variant={"modalbutton"}
                    onClick={() => {
                      setIsOpen(false);
                      navigate("/app/billing");
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-dark/50 hover:bg-secondary-foreground/50 font-medium transition cursor-pointer"
                    icon={<LuShieldCheck size={15} className="text-dark/50" />}
                    children={"Subscription & Limits"}
                  />

                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleLogout}
                    icon={<FiLogOut size={14} />}
                    iconPosition="left"
                    className="w-full flex items-center gap-2 text-rose-600 hover:bg-rose-50/70"
                    children="Sign in screen / 2FA View"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
