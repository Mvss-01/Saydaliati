type Coordinates = { lat: number; lng: number };

function validCoordinates(lat: number, lng: number): boolean {
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
}

function coordinatesFromText(text: string): Coordinates | null {
  const patterns = [
    /@(-?\d{1,2}(?:\.\d+)?),\s*(-?\d{1,3}(?:\.\d+)?)/,
    /!3d(-?\d{1,2}(?:\.\d+)?)!4d(-?\d{1,3}(?:\.\d+)?)/,
  ];
  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (match) {
      const position = { lat: Number(match[1]), lng: Number(match[2]) };
      if (validCoordinates(position.lat, position.lng)) return position;
    }
  }
  return null;
}

function isAllowedGoogleMapsUrl(url: URL): boolean {
  const host = url.hostname.toLowerCase();
  if (host === "maps.app.goo.gl" || host === "goo.gl" || host === "maps.google.com") return true;
  return (host === "google.com" || host === "www.google.com") && url.pathname.startsWith("/maps");
}

function coordinatesFromUrl(url: URL): Coordinates | null {
  const fromText = coordinatesFromText(url.href);
  if (fromText) return fromText;
  for (const key of ["q", "query"]) {
    const value = url.searchParams.get(key);
    if (!value) continue;
    const match = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/.exec(value);
    if (match) {
      const position = { lat: Number(match[1]), lng: Number(match[2]) };
      if (validCoordinates(position.lat, position.lng)) return position;
    }
  }
  return null;
}

export async function POST(request: Request) {
  let value: unknown;
  try {
    value = (await request.json()).url;
  } catch {
    return Response.json({ error: "Fournissez un lien Google Maps valide." }, { status: 400 });
  }
  if (typeof value !== "string" || value.length > 4000) {
    return Response.json({ error: "Fournissez un lien Google Maps valide." }, { status: 400 });
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return Response.json({ error: "Lien Google Maps invalide." }, { status: 400 });
  }
  if ((url.protocol !== "https:" && url.protocol !== "http:") || !isAllowedGoogleMapsUrl(url)) {
    return Response.json({ error: "Seuls les liens Google Maps sont acceptés." }, { status: 400 });
  }

  const directCoordinates = coordinatesFromUrl(url);
  if (directCoordinates) return Response.json(directCoordinates);

  try {
    const response = await fetch(url, {
      redirect: "follow",
      headers: { "User-Agent": "Saydaliti/0.1.0 (pharmacy location form)" },
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    const finalUrl = new URL(response.url);
    if (!response.ok || !isAllowedGoogleMapsUrl(finalUrl)) {
      return Response.json({ error: "Impossible de suivre ce lien Google Maps." }, { status: 400 });
    }
    const position = coordinatesFromUrl(finalUrl);
    if (!position) {
      return Response.json({ error: "Aucune coordonnée n’a été trouvée dans ce lien Google Maps." }, { status: 422 });
    }
    return Response.json(position);
  } catch (error) {
    console.error("Google Maps share-link resolution failed:", error);
    return Response.json({ error: "Impossible de suivre ce lien Google Maps." }, { status: 502 });
  }
}
