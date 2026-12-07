import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BsArrowRight } from "react-icons/bs";
import {
  useLazyGetOrganizationQuery,
  useLazyGetOrganizationsQuery,
  useSelectOperationalHubMutation,
  type HubRecord,
  type OrganizationRecord,
} from "@/features/auth/api/authApi";
import { Auth_Storage_Keys, getAccessToken, setAuthTokens } from "@/features/auth/api/token";

interface HubItem {
  id: string;
  name: string;
  code: string;
  address: string;
  isPrimary: boolean;
}

interface OrganizationContext {
  id: string;
  name: string;
  code: string;
  primaryHubId: string;
  hubs: HubItem[];
}

const getId = (id: string | undefined | null) => id == null ? "" : String(id);

const formatAddress = (hub: HubRecord) => {
  if (!hub.address) return "Address not provided";
  return [
    hub.address.line1,
    hub.address.line2,
    hub.address.city,
    hub.address.state,
    hub.address.postalCode,
  ].filter(Boolean).join(", ");
};

export default function SelectHubPage() {
  const navigate = useNavigate();
  const [getOrganizations] = useLazyGetOrganizationsQuery();
  const [getOrganization] = useLazyGetOrganizationQuery();
  const [selectOperationalHub, { isLoading: isSaving }] = useSelectOperationalHubMutation();
  const [context, setContext] = useState<OrganizationContext | null>(null);
  const [selectedHubId, setSelectedHubId] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [serverError, setServerError] = useState<string | null>(null);
  const organizationCode = useMemo(
    () => sessionStorage.getItem(Auth_Storage_Keys.ORG_CODE)?.trim().toUpperCase() ?? "",
    [],
  );

  useEffect(() => {
    let isCurrent = true;
    const loadOrganizationHubs = async () => {
      if (!getAccessToken()) {
        setServerError("Your login session is missing. Please sign in again.");
        setIsLoading(false);
        return;
      }
      if (!organizationCode) {
        setServerError("Organization code is missing. Please sign in again.");
        setIsLoading(false);
        return;
      }

      try {
        const organizationList = await getOrganizations().unwrap();
        const match = organizationList.items.find(
          (organization: OrganizationRecord) =>
            organization.code.trim().toUpperCase() === organizationCode,
        );
        if (!match) {
          throw new Error("This account does not have access to the entered organization code.");
        }

        const organizationId = getId(match._id ?? match.id);
        if (!organizationId) throw new Error("The organization response did not include an ID.");

        const details = await getOrganization(organizationId).unwrap();
        const organization = details.organization;
        const primaryHubId = getId(organization.primaryHubId);
        const hubs = details.hubs
          .filter((hub) => hub.status !== "inactive")
          .map((hub) => {
            const id = getId(hub._id ?? hub.id);
            return {
              id,
              name: hub.name,
              code: hub.code,
              address: formatAddress(hub),
              isPrimary: hub.isPrimary === true || id === primaryHubId,
            };
          });
        if (hubs.length === 0) throw new Error("This organization has no active hubs.");

        if (isCurrent) {
          const nextContext = {
            id: organizationId,
            name: organization.name,
            code: organization.code,
            primaryHubId,
            hubs,
          };
          setContext(nextContext);
          setSelectedHubId(
            hubs.find((hub) => hub.id === primaryHubId)?.id ??
              hubs.find((hub) => hub.isPrimary)?.id ??
              hubs[0].id,
          );
          localStorage.setItem(
            Auth_Storage_Keys.ORGANIZATION,
            JSON.stringify({ id: organizationId, name: organization.name, code: organization.code }),
          );
        }
      } catch (error) {
        if (isCurrent) {
          const apiError = error as { data?: { message?: string; error?: string } };
          setServerError(
            apiError.data?.message ?? apiError.data?.error ??
              (error instanceof Error ? error.message : "Unable to load organization hubs."),
          );
        }
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    };

    void loadOrganizationHubs();
    return () => { isCurrent = false; };
  }, [getOrganization, getOrganizations, organizationCode]);

  const handleLaunchDashboard = async () => {
    if (!context || !selectedHubId) return;
    setServerError(null);
    try {
      const response = await selectOperationalHub({
        organizationId: context.id,
        hubId: selectedHubId,
      }).unwrap();
      setAuthTokens(response.accessToken);
      localStorage.setItem(
        Auth_Storage_Keys.OPERATIONAL_HUB,
        JSON.stringify(response.operationalHub),
      );
      navigate("/app/dashboard", {
        replace: true,
        state: { selectedHub: response.operationalHub },
      });
    } catch (error) {
      const apiError = error as { data?: { message?: string; error?: string } };
      setServerError(
        apiError.data?.message ?? apiError.data?.error ??
          (error instanceof Error ? error.message : "Unable to select this hub."),
      );
    }
  };

  return (
    <div className="w-full max-w-120 rounded-2xl bg-white p-7 shadow-2xl text-slate-900 border border-slate-100">
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
          Select operational hub
        </h1>
        <p className="mt-1.5 text-xs text-slate-500 font-medium">
          {context ? `${context.name} · Choose your primary dispatch hub` : "Choose your primary dispatch hub"}
        </p>
      </div>

      {serverError && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-2.5 text-xs text-red-700" role="alert">
          {serverError}
        </div>
      )}

      {isLoading ? (
        <div className="py-10 text-center text-sm text-slate-500" role="status">
          Loading organization hubs...
        </div>
      ) : context ? (
        <>
          <div className="space-y-3.5 mb-7">
            {context.hubs.map((hub) => {
              const isSelected = selectedHubId === hub.id;
              return (
                <div
                  key={hub.id}
                  onClick={() => setSelectedHubId(hub.id)}
                  className={`relative flex items-start gap-3.5 p-4 rounded-xl border cursor-pointer transition-all ${isSelected ? "border-blue-500 bg-blue-50/40 shadow-sm" : "border-slate-200 hover:border-slate-300 bg-white"}`}
                >
                  <div className="pt-0.5">
                    <input type="radio"
                     name="operationalHub" 
                     id={hub.id}
                    checked={isSelected} 
                    onChange={() => setSelectedHubId(hub.id)}
                    className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-slate-900">{hub.name}</span>
                      {hub.isPrimary && <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Primary
                        </span>}
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 truncate">{hub.address}</p>
                    <p className="mt-2 text-xs text-slate-500">Hub code: {hub.code}</p>
                  </div>
                  <span 
                  className="h-2 w-2 rounded-full bg-emerald-500 mt-1 shrink-0"
                   aria-label="Active status" 
                   />
                </div>
              );
            })}
          </div>
          <button
            type="button"
            onClick={handleLaunchDashboard}
            disabled={!selectedHubId || isSaving}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-500 hover:bg-blue-600 active:scale-[0.99] py-3 text-sm font-semibold text-white shadow-md transition-all disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>{isSaving ? "Saving hub..." : "Launch Operations Dashboard"}</span>
            <BsArrowRight className="w-4 h-4" />
          </button>
        </>
      ) : (
        <button type="button" onClick={() => window.location.reload()} className="w-full rounded-xl bg-blue-500 py-3 text-sm font-semibold text-white">
          Retry loading hubs
        </button>
      )}
    </div>
  );
}
