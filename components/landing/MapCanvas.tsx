"use client";

import { useMemo } from "react";
import { MapContainer, Marker, TileLayer } from "react-leaflet";
import L from "leaflet";
import { useTranslations } from "next-intl";

type Pharmacy = { name: string; status: "available" | "limited" | "out"; distance: string; lat: number; lng: number };

const CENTER: [number, number] = [
  Number(process.env.NEXT_PUBLIC_MAP_LAT) || 36.7538,
  Number(process.env.NEXT_PUBLIC_MAP_LNG) || 3.0588,
];
const CARTO_API_KEY = process.env.NEXT_PUBLIC_CARTO_API_KEY;

function markerIcon(color: string, current = false) {
  const html = current
    ? '<span class="map-current-marker"><span></span></span>'
    : `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="38" viewBox="0 0 30 38" aria-hidden="true"><path d="M15 1C7.3 1 1 7.2 1 14.8 1 25 15 37 15 37s14-12 14-22.2C29 7.2 22.7 1 15 1Z" fill="${color}" stroke="white" stroke-width="2"/><circle cx="15" cy="14" r="5" fill="white"/></svg>`;
  return L.divIcon({ className: current ? "map-current-icon" : "map-pharmacy-icon", html, iconSize: current ? [20, 20] : [30, 38], iconAnchor: current ? [10, 10] : [15, 36] });
}

export default function MapCanvas() {
  const t = useTranslations("landing.map");
  const pharmacies = t.raw("pharmacies") as Pharmacy[];
  const tileUrl = CARTO_API_KEY
    ? `https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png?api_key=${CARTO_API_KEY}`
    : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
  const attribution = CARTO_API_KEY
    ? t("attributionCarto")
    : t("attributionOpenStreetMap");
  const icons = useMemo(
    () => ({
      available: markerIcon("#0B7A62"),
      limited: markerIcon("#E18A20"),
      out: markerIcon("#D34B48"),
      current: markerIcon("#3182CE", true),
    }),
    [],
  );

  return (
    <div className="relative mx-2 h-[150px] overflow-hidden rounded-[12px]" role="img" aria-label={t("mapLabel")}>
      <MapContainer
        center={CENTER}
        zoom={15}
        zoomControl={false}
        attributionControl={false}
        dragging={false}
        scrollWheelZoom={false}
        doubleClickZoom={false}
        touchZoom={false}
        boxZoom={false}
        keyboard={false}
        className="h-full w-full"
      >
        <TileLayer
          url={tileUrl}
          attribution={CARTO_API_KEY
            ? '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
            : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'}
        />
        {pharmacies.map((pharmacy) => (
          <Marker
            key={pharmacy.name}
            position={[pharmacy.lat, pharmacy.lng]}
            icon={icons[pharmacy.status]}
            title={`${pharmacy.name} - ${t(pharmacy.status)}`}
            alt={`${pharmacy.name} - ${t(pharmacy.status)}`}
            interactive={false}
          />
        ))}
        <Marker position={CENTER} icon={icons.current} title={t("youAreHere")} alt={t("youAreHere")} interactive={false} />
      </MapContainer>
      <span className="absolute bottom-1 end-1 z-[400] rounded bg-white/90 px-1 text-[6px] text-muted">{attribution}</span>
    </div>
  );
}
