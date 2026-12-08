const NOMINATIM_URL = "https://nominatim.openstreetmap.org";
const NOMINATIM_HEADERS = {
  "User-Agent": "Saydaliti/0.1.0 (pharmacy location form)",
  "Accept-Language": "fr,en",
};

function validCoordinates(lat: number, lon: number) {
  return Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const latValue = searchParams.get("lat");
  const lonValue = searchParams.get("lon");
  const query = searchParams.get("q")?.trim();
  const reverse = latValue !== null || lonValue !== null;

  if (reverse) {
    const lat = Number(latValue);
    const lon = Number(lonValue);
    if (latValue === null || lonValue === null || !validCoordinates(lat, lon)) {
      return Response.json({ error: "Coordonnées invalides." }, { status: 400 });
    }
    const url = new URL("/reverse", NOMINATIM_URL);
    url.search = new URLSearchParams({
      format: "json",
      addressdetails: "1",
      lat: String(lat),
      lon: String(lon),
    }).toString();
    return fetchNominatim(url, request.signal);
  }

  if (!query || query.length < 3 || query.length > 200) {
    return Response.json({ error: "Saisissez au moins 3 caractères pour rechercher." }, { status: 400 });
  }
  const url = new URL("/search", NOMINATIM_URL);
  url.search = new URLSearchParams({
    format: "json",
    addressdetails: "1",
    countrycodes: "dz",
    limit: "6",
    q: query,
  }).toString();
  return fetchNominatim(url, request.signal);
}

async function fetchNominatim(url: URL, signal: AbortSignal) {
  try {
    const response = await fetch(url, {
      headers: NOMINATIM_HEADERS,
      signal,
      cache: "no-store",
    });
    if (!response.ok) {
      return Response.json({ error: "Le service de recherche d’adresses est momentanément indisponible." }, { status: 502 });
    }
    return Response.json(await response.json());
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return Response.json({ error: "Recherche annulée." }, { status: 499 });
    }
    console.error("Nominatim request failed:", error);
    return Response.json({ error: "Impossible de joindre le service de recherche d’adresses." }, { status: 502 });
  }
}
