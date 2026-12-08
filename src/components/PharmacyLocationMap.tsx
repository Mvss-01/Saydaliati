"use client";

import L from "leaflet";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";

type GeocodeAddress = Record<string, string>;
type PlaceResult = {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  address: GeocodeAddress;
};
type Location = { lat: number; lng: number };
type PortalTargets = { map: HTMLElement; controls: HTMLElement };

const TIZI_OUZOU: [number, number] = [36.7118, 4.0459];
const markerIcon = L.divIcon({
  className: "pharmacy-location-marker",
  html: '<span aria-hidden="true"></span>',
  iconSize: [32, 40],
  iconAnchor: [16, 38],
});

function isLocation(lat: number, lng: number) {
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
}

function parseCoordinates(value: string): Location | null {
  const match = /^\s*(-?\d+(?:\.\d+)?)\s*[,;]\s*(-?\d+(?:\.\d+)?)\s*$/.exec(value);
  if (!match) return null;
  const lat = Number(match[1]);
  const lng = Number(match[2]);
  return isLocation(lat, lng) ? { lat, lng } : null;
}

function setFieldValue(id: string, value: string) {
  if (!value) return;
  const field = document.getElementById(id);
  if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement)) return;
  field.value = value;
  field.dispatchEvent(new Event(field instanceof HTMLSelectElement ? "change" : "input", { bubbles: true }));
}

function normalizeWilaya(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\b(province|wilaya|ولاية)\b/g, "")
    .replace(/[’']/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function fillAddressFields(place: Pick<PlaceResult, "address" | "display_name">) {
  const { address } = place;
  const street = [address.house_number, address.road || address.pedestrian || address.footway]
    .filter(Boolean)
    .join(" ");
  const commune = address.city || address.town || address.village || address.municipality || address.hamlet || address.county;
  const quartier = address.neighbourhood || address.suburb || address.quarter || address.residential;
  setFieldValue("s-adresse", street || place.display_name);
  setFieldValue("s-ville", commune || address.city_district || "");
  setFieldValue("s-quartier", quartier || "");

  const wilayaName = address.state || address.province || address.region || "";
  const wilaya = document.getElementById("s-wilaya");
  if (wilaya instanceof HTMLSelectElement && wilayaName) {
    const target = normalizeWilaya(wilayaName);
    const option = Array.from(wilaya.options).find((item) => {
      const name = normalizeWilaya(item.textContent?.split("·").pop() || "");
      return name && (target === name || target.startsWith(`${name} `) || target.endsWith(` ${name}`));
    });
    if (option) setFieldValue("s-wilaya", option.value);
  }
}

function MapInteractions({
  location,
  onChoose,
}: {
  location: Location | null;
  onChoose: (position: Location) => void;
}) {
  const map = useMap();

  useEffect(() => {
    map.setView(location ? [location.lat, location.lng] : TIZI_OUZOU, location ? 16 : 6);
  }, [location, map]);

  useEffect(() => {
    const resize = () => window.requestAnimationFrame(() => map.invalidateSize());
    window.addEventListener("saydaliti:map-visible", resize);
    const observer = new ResizeObserver(resize);
    observer.observe(map.getContainer());
    return () => {
      observer.disconnect();
      window.removeEventListener("saydaliti:map-visible", resize);
    };
  }, [map]);

  useMapEvents({
    click(event) {
      onChoose({ lat: event.latlng.lat, lng: event.latlng.lng });
    },
  });

  return null;
}

export default function PharmacyLocationMap() {
  const [targets, setTargets] = useState<PortalTargets | null>(null);
  const [location, setLocation] = useState<Location | null>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PlaceResult[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [resolvingLink, setResolvingLink] = useState(false);
  const [pasteValue, setPasteValue] = useState("");
  const searchController = useRef<AbortController | null>(null);
  const locationController = useRef<AbortController | null>(null);

  useEffect(() => {
    const map = document.getElementById("signup-map");
    if (!map) return;
    map.parentElement?.querySelector(".map-help")?.remove();
    const controls = document.createElement("div");
    controls.className = "signup-location-controls";
    map.before(controls);
    const frame = window.requestAnimationFrame(() => setTargets({ map, controls }));
    return () => {
      window.cancelAnimationFrame(frame);
      controls.remove();
    };
  }, []);

  const applyLocation = useCallback((next: Location) => {
    setLocation(next);
    window.dispatchEvent(new CustomEvent("saydaliti:location-change", { detail: next }));
  }, []);

  const reverseGeocode = useCallback(async (next: Location) => {
    locationController.current?.abort();
    const controller = new AbortController();
    locationController.current = controller;
    setBusy(true);
    setError("");
    try {
      const params = new URLSearchParams({ lat: String(next.lat), lon: String(next.lng) });
      const response = await fetch(`/api/geocode?${params}`, { signal: controller.signal });
      const data = (await response.json()) as PlaceResult | { error?: string };
      if (!response.ok) throw new Error("error" in data ? data.error : "Adresse introuvable.");
      if ("address" in data && "display_name" in data) fillAddressFields(data);
    } catch (reason) {
      if (reason instanceof Error && reason.name !== "AbortError") {
        setError(reason.message || "Impossible de trouver l’adresse.");
      }
    } finally {
      if (locationController.current === controller) {
        setBusy(false);
        window.dispatchEvent(new CustomEvent("saydaliti:location-pending", { detail: false }));
      }
    }
  }, []);

  const chooseLocation = useCallback(
    (next: Location) => {
      if (!isLocation(next.lat, next.lng)) {
        setError("Coordonnées invalides.");
        return;
      }
      applyLocation(next);
      window.dispatchEvent(new CustomEvent("saydaliti:location-pending", { detail: true }));
      void reverseGeocode(next);
    },
    [applyLocation, reverseGeocode],
  );

  useEffect(() => {
    const controller = new AbortController();
    if (query.trim().length < 3) {
      return () => controller.abort();
    }
    const timer = window.setTimeout(async () => {
      searchController.current?.abort();
      searchController.current = controller;
      try {
        const params = new URLSearchParams({ q: query.trim() });
        const response = await fetch(`/api/geocode?${params}`, { signal: controller.signal });
        const data = (await response.json()) as PlaceResult[] | { error?: string };
        if (!response.ok) throw new Error("error" in data ? data.error : "Recherche impossible.");
        setResults(Array.isArray(data) ? data : []);
        setError("");
      } catch (reason) {
        if (reason instanceof Error && reason.name !== "AbortError") setError(reason.message);
      }
    }, 1000);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    const reset = () => {
      locationController.current?.abort();
      setLocation(null);
      setQuery("");
      setPasteValue("");
      setResults([]);
      setError("");
      setBusy(false);
      window.dispatchEvent(new CustomEvent("saydaliti:location-pending", { detail: false }));
    };
    window.addEventListener("saydaliti:location-reset", reset);
    return () => window.removeEventListener("saydaliti:location-reset", reset);
  }, []);

  async function resolvePastedLocation() {
    const value = pasteValue.trim();
    if (!value) return;
    const coordinates = parseCoordinates(value);
    if (coordinates) {
      chooseLocation(coordinates);
      return;
    }

    let url: URL;
    try {
      url = new URL(value);
    } catch {
      setError("Collez un lien Google Maps valide ou des coordonnées « latitude, longitude ».");
      return;
    }
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      setError("Le lien doit commencer par http:// ou https://.");
      return;
    }

    setResolvingLink(true);
    setError("");
    try {
      const response = await fetch("/api/resolve-maps-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: value }),
      });
      const data = (await response.json()) as (Location & { error?: string });
      if (!response.ok) throw new Error(data.error || "Impossible de lire ce lien Google Maps.");
      chooseLocation({ lat: data.lat, lng: data.lng });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Impossible de lire ce lien Google Maps.");
    } finally {
      setResolvingLink(false);
    }
  }

  function useCurrentLocation() {
    setError("");
    if (!navigator.geolocation) {
      setError("La géolocalisation n’est pas disponible sur cet appareil.");
      return;
    }
    setBusy(true);
    window.dispatchEvent(new CustomEvent("saydaliti:location-pending", { detail: true }));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => chooseLocation({ lat: coords.latitude, lng: coords.longitude }),
      () => {
        setBusy(false);
        window.dispatchEvent(new CustomEvent("saydaliti:location-pending", { detail: false }));
        setError("Position refusée ou introuvable. Autorisez la localisation ou cliquez sur la carte.");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  function selectResult(place: PlaceResult) {
    const next = { lat: Number(place.lat), lng: Number(place.lon) };
    if (!isLocation(next.lat, next.lng)) {
      setError("Coordonnées de recherche invalides.");
      return;
    }
    locationController.current?.abort();
    setBusy(false);
    window.dispatchEvent(new CustomEvent("saydaliti:location-pending", { detail: false }));
    applyLocation(next);
    fillAddressFields(place);
    setResults([]);
    setQuery("");
    setError("");
  }

  if (!targets) return null;

  return (
    <>
      {createPortal(
        <div className="location-tools">
          <label htmlFor="location-search">Rechercher une adresse ou un lieu</label>
          <input
            id="location-search"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setResults([]);
            }}
            placeholder="Ex. Pharmacie, Tizi Ouzou"
            autoComplete="off"
          />
          {results.length > 0 && (
            <ul className="location-results">
              {results.map((place) => (
                <li key={place.place_id}>
                  <button type="button" onClick={() => selectResult(place)}>{place.display_name}</button>
                </li>
              ))}
            </ul>
          )}
          <label htmlFor="maps-link">Lien Google Maps ou coordonnées</label>
          <div className="location-paste-row">
            <input
              id="maps-link"
              type="text"
              value={pasteValue}
              onChange={(event) => setPasteValue(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  void resolvePastedLocation();
                }
              }}
              placeholder="https://maps.app.goo.gl/… ou 36.7, 4.0"
            />
            <button type="button" className="btn" onClick={() => void resolvePastedLocation()} disabled={resolvingLink}>
              {resolvingLink ? "Lecture…" : "Utiliser"}
            </button>
          </div>
          <button type="button" className="link-btn location-gps" onClick={useCurrentLocation}>
            📍 Utiliser ma position actuelle
          </button>
          <p id="pos-txt" className="muted small" aria-live="polite">
            {location
              ? `Coordonnées : ${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}`
              : "Cliquez sur la carte pour placer votre pharmacie."}
            {busy && " · Recherche de l’adresse…"}
          </p>
          {error && <p className="location-error" role="status">{error}</p>}
          <p className="location-hint">Vous pouvez aussi cliquer sur la carte ou déplacer l’épingle. L’adresse, la commune et la wilaya restent modifiables.</p>
        </div>,
        targets.controls,
      )}
      {createPortal(
        <MapContainer center={TIZI_OUZOU} zoom={6} scrollWheelZoom className="signup-leaflet-map">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />
          <MapInteractions location={location} onChoose={chooseLocation} />
          {location && (
            <Marker
              position={[location.lat, location.lng]}
              icon={markerIcon}
              draggable
              eventHandlers={{
                dragend(event) {
                  const position = event.target.getLatLng();
                  chooseLocation({ lat: position.lat, lng: position.lng });
                },
              }}
            />
          )}
        </MapContainer>,
        targets.map,
      )}
    </>
  );
}
