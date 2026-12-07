import React from "react";
import { HiOutlineBuildingOffice2 } from "react-icons/hi2";
import type { HubItem } from "@/layouts/app/components/hubList";
import { Button, Modal } from "@routeiq/ui";

interface HubSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedHubId: string;
  onSelectHub: (hub: HubItem) => void | Promise<void>;
  customHubs: HubItem[];
  isLoading?: boolean;
  loadError?: string | null;
  selectingHubId?: string | null;
  onRetry?: () => void;
}

export const HubSelectorModal: React.FC<HubSelectorModalProps> = ({
  isOpen,
  onClose,
  selectedHubId,
  onSelectHub,
  customHubs,
  isLoading = false,
  loadError,
  selectingHubId,
  onRetry,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="3xl"
      icon={<HiOutlineBuildingOffice2 size={22} />}
      title="Select Operating Distribution Center"
      subtitle="Switch workspace to view tactical fleet and order manifests"
      footer={
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="bg-background text-primary-foreground hover:bg-dark px-5 rounded-lg"
          children="Close"
        />
      }
    >
      {isLoading ? (
        <p className="py-8 text-center text-sm text-dark/60" role="status">Loading hubs...</p>
      ) : loadError ? (
        <div className="py-5 text-center">
          <p className="text-sm text-destructive" role="alert">{loadError}</p>
          {onRetry && <Button 
          type="button" 
          variant="outline" 
          className="mt-3" 
          onClick={onRetry} 
          children="Retry" 
          />}
        </div>
      ) : customHubs.length === 0 ? (
        <p className="py-8 text-center text-sm text-secondary-foreground">No active hubs are available.</p>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {customHubs.map((hub) => {
          const isSelected = selectedHubId === hub.id;
          const isSelecting = selectingHubId === hub.id;

          return (
            <div
              key={hub.id}
              onClick={() => { if (!selectingHubId) void onSelectHub(hub); }}
              aria-busy={isSelecting}
              className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${
                isSelected
                  ? "border-primary bg-primary/10 shadow-xs ring-1 ring-primary/20"
                  : "border-secondary/20 bg-primary-foreground hover:border-secondary-foreground hover:bg-secondary-foreground/10"
              } ${selectingHubId ? "opacity-70" : ""}`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-dark tracking-wider">
                  {hub.code}
                </span>
                <span className="text-[11px] font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-md border border-primary/20">
                  {isSelecting ? "Selecting..." : hub.zone || (hub.isPrimary ? "Primary" : "Active")}
                </span>
              </div>

              <div className="mt-2.5">
                <h4 className="text-xs font-bold text-dark line-clamp-1">
                  {hub.name}
                </h4>
                <p className="text-[11px] text-dark/40 font-medium line-clamp-1 mt-0.5">
                  {hub.address}
                </p>
              </div>

              {hub.stats && <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-secondary-foreground text-[10px]">
                <div>
                  <span className="text-dark/50 block font-medium">Orders</span>
                  <span className="text-dark font-bold text-xs">{hub.stats.orders}</span>
                </div>
                <div>
                  <span className="text-dark/50 block font-medium">Fleet</span>
                  <span className="text-dark font-bold text-xs">{hub.stats.fleet}</span>
                </div>
                <div>
                  <span className="text-dark/50 block font-medium">On-Time SLA</span>
                  <span className="text-success font-bold text-xs">{hub.stats.onTimeSla}</span>
                </div>
              </div>}
            </div>
          );
        })}
      </div>
      )}
    </Modal>
  );
};

export default HubSelectorModal;
