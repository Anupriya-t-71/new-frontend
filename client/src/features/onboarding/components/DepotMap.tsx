import React, { useMemo } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";

const customPinIcon = L.divIcon({
  className: "custom-depot-pin",
  html: `
    <div style="display:flex; flex-direction:column; align-items:center; transform:translate(-50%, -100%); cursor:grab;">
      <div style="background:#2563eb; color:white; padding:3px 8px; border-radius:6px; font-size:10px; font-weight:bold; font-family:monospace; border:1px solid #60a5fa; box-shadow:0 4px 6px -1px rgba(0,0,0,0.25); white-space:nowrap;">
        📦 DEPOT GATE
      </div>
      <div style="width:2px; height:10px; background:#2563eb;"></div>
      <div style="width:10px; height:10px; border-radius:50%; background:#2563eb; border:2px solid white; box-shadow:0 0 8px rgba(37,99,235,0.8);"></div>
    </div>
  `,
  iconSize: [0, 0],
});

interface DepotMapProps {
  lat: number;
  lng: number;
  onPositionChange: (lat: number, lng: number) => void;
}

function ChangeView({ center }: { center: [number, number] }) {
  const map = useMap();
  map.setView(center, map.getZoom());
  return null;
}

function MapClickHandler({
  onPositionChange,
}: {
  onPositionChange: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      const lat = Number(e.latlng.lat.toFixed(6));
      const lng = Number(e.latlng.lng.toFixed(6));
      if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        onPositionChange(lat, lng);
      }
    },
  });
  return null;
}

export const DepotMap: React.FC<DepotMapProps> = ({ lat, lng, onPositionChange }) => {
  const position = useMemo<[number, number]>(() => [lat, lng], [lat, lng]);

  const eventHandlers = useMemo(
    () => ({
      dragend(e: any) {
        const marker = e.target;
        if (marker) {
          const newPos = marker.getLatLng();
          const newLat = Number(newPos.lat.toFixed(6));
          const newLng = Number(newPos.lng.toFixed(6));
          if (newLat >= -90 && newLat <= 90 && newLng >= -180 && newLng <= 180) {
            onPositionChange(newLat, newLng);
          }
        }
      },
    }),
    [onPositionChange]
  );

  return (
    <MapContainer
      center={position}
      zoom={14}
      scrollWheelZoom={true}
      className="w-full h-full z-10"
    >
      <ChangeView center={position} />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker
        position={position}
        icon={customPinIcon}
        draggable={true}
        eventHandlers={eventHandlers}
      />
      <MapClickHandler onPositionChange={onPositionChange} />
    </MapContainer>
  );
};

export default DepotMap;