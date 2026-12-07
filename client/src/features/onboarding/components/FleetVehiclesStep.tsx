import type { Dispatch, SetStateAction } from "react";
import { Button, Input } from "@routeiq/ui";
import { fleetTiers } from "@/features/onboarding/onboardingData";

interface Vehicle {
  id: string;
  regPlate: string;
  model: string;
  bodyType: string;
  telematics: string;
}
interface Constraints {
  maxStops: string;
  startOrigin: string;
  serviceBuffer: string;
}
interface Props {
  vehicles: Vehicle[];
  onRemoveVehicle: (vehicleId: string) => void;
  isLoading: boolean;
  error: string | null;
  isSavingConfiguration: boolean;
  selectedFleetTier: string;
  setSelectedFleetTier: (value: string) => void;
  constraints: Constraints;
  setConstraints: Dispatch<SetStateAction<Constraints>>;
  autoSyncTelematics: boolean;
  setAutoSyncTelematics: (value: boolean) => void;
  onAddVehicle: () => void;
  onBack: () => void;
  onContinue: () => void;
}
export default function FleetVehiclesStep(props: Props) {
  return (
    <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
      <header>
        <h2 className="text-xl font-bold text-slate-900">Configure your fleet & vehicles</h2>
        <p className="mt-1 text-xs text-slate-500">
          Add operational vehicles, payload limits, and telematics profiles.
        </p>
      </header>
      <div className="flex flex-wrap gap-2">
        {fleetTiers.map((tier) => (
          <Button
            key={tier}
            type="button"
            variant={props.selectedFleetTier === tier ? "primary" : "outline"}
            onClick={() => props.setSelectedFleetTier(tier)}
          >
            {tier}
          </Button>
        ))}
      </div>
      <div className="flex justify-end">
        <Button type="button" variant="outline" onClick={props.onAddVehicle}>
          Add vehicle
        </Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-100 text-slate-600">
            <tr>
              <th className="p-3">Reg. plate</th>
              <th className="p-3">Model & payload</th>
              <th className="p-3">Body type</th>
              <th className="p-3">Telematics</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {props.isLoading && (
              <tr>
                <td className="p-4 text-center text-slate-500" colSpan={5}>
                  Loading vehicles...
                </td>
              </tr>
            )}
            {!props.isLoading &&
              props.vehicles.map((vehicle) => (
                <tr key={vehicle.id} className="border-b border-slate-100">
                  <td className="p-3">{vehicle.regPlate}</td>
                  <td className="p-3">{vehicle.model}</td>
                  <td className="p-3">{vehicle.bodyType}</td>
                  <td className="p-3">{vehicle.telematics}</td>
                  <td className="p-3">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => props.onRemoveVehicle(vehicle.id)}
                    >
                      Remove
                    </Button>
                  </td>
                </tr>
              ))}
            {!props.isLoading && props.vehicles.length === 0 && (
              <tr>
                <td className="p-4 text-center text-slate-500" colSpan={5}>
                  No vehicles configured for this hub yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {props.error && (
        <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
          {props.error}
        </div>
      )}
      <div className="grid gap-4 rounded-xl bg-blue-50 p-5 md:grid-cols-3">
        <label className="text-xs">
          Max stops per route
          <Input
            value={props.constraints.maxStops}
            onChange={(e) => props.setConstraints((v) => ({ ...v, maxStops: e.target.value }))}
          />
        </label>
        <label className="text-xs">
          Default start origin
          <Input
            value={props.constraints.startOrigin}
            onChange={(e) => props.setConstraints((v) => ({ ...v, startOrigin: e.target.value }))}
          />
        </label>
        <label className="text-xs">
          Service duration buffer
          <Input
            value={props.constraints.serviceBuffer}
            onChange={(e) => props.setConstraints((v) => ({ ...v, serviceBuffer: e.target.value }))}
          />
        </label>
      </div>
      <label className="flex items-center justify-between rounded-lg bg-blue-50 p-4 text-xs">
        Auto-sync telematics profiles
        <input
          type="checkbox"
          checked={props.autoSyncTelematics}
          onChange={(e) => props.setAutoSyncTelematics(e.target.checked)}
        />
      </label>
      <footer className="relative flex justify-between border-t border-slate-100 pt-5">
        <Button type="button" variant="outline" onClick={props.onBack}>
          Back
        </Button>
        <span className="text-xs font-mono text-slate-400 absolute right-60 bottom-3">Step 2 of 4</span>
        <Button
          type="button"
          variant="primary"
          onClick={props.onContinue}
          disabled={props.isSavingConfiguration}
        >
          Continue to Users & Roles
        </Button>
      </footer>
    </section>
  );
}