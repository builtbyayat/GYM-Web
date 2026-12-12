import type { Settings } from "../types";
import { isSafeHttpUrl } from "./validation";

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface RouteResult {
  coordinates: [number, number][];
  distanceKm: number;
  durationMin: number;
  isEstimate: boolean;
}

function isValidCoordPair(lat: number, lng: number): boolean {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return false;
  if (lat === 0 && lng === 0) return false;
  return true;
}

export function parseCoordinates(raw: string): Coordinates | null {
  const input = raw.trim();
  if (!input) return null;

  const patterns = [
    /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/,
    /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/,
    /[?&](?:viewpoint|q|ll)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/,
    /^(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)$/,
  ];

  for (const re of patterns) {
    const m = input.match(re);
    if (m) {
      const lat = Number(m[1]);
      const lng = Number(m[2]);
      if (isValidCoordPair(lat, lng)) {
        return { lat, lng };
      }
    }
  }

  return null;
}

function stripPlotNumbers(text: string): string {
  return text
    .replace(/\b\d+\s*[\/\-]\s*\d+[a-zA-Z]?\b/g, " ")
    .replace(/(^|\s)\d+[a-zA-Z]?(?=\s|$)/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildGeocodeCandidates(address: string): string[] {
  const trimmed = address.trim();
  if (!trimmed) return [];

  const candidates: string[] = [trimmed];
  const noPlot = stripPlotNumbers(trimmed.replace(/,/g, " "));
  if (noPlot && noPlot !== trimmed) {
    candidates.push(noPlot);
  }

  const commaParts = trimmed
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  if (commaParts.length >= 2) {
    candidates.push(commaParts.slice(1).join(", "));
    candidates.push(commaParts.slice(-2).join(", "));
    const cleanParts = commaParts.map(stripPlotNumbers).filter(Boolean);
    if (cleanParts.length >= 2) {
      candidates.push(cleanParts.join(", "));
      candidates.push(`${cleanParts[cleanParts.length - 1]}, ${cleanParts[0]}`);
    }
  }

  const words = noPlot.split(/\s+/).filter((w) => w.length >= 2);
  if (words.length >= 3) {
    candidates.push(`${words[0]} ${words[1]} ${words[words.length - 1]}`);
    candidates.push(words.slice(-3).join(" "));
    candidates.push(`${words.slice(-3, -1).join("")} ${words[words.length - 1]}`);
    candidates.push(`${words[0]}${words[1]} ${words[words.length - 1]}`);
  }
  if (words.length >= 2) {
    candidates.push(words.slice(-2).join(" "));
    candidates.push(`${words[0]} ${words[words.length - 1]}`);
  }
  if (words.length >= 1) {
    candidates.push(words[words.length - 1]);
    if (words[0] !== words[words.length - 1]) {
      candidates.push(words[0]);
    }
  }

  return Array.from(new Set(candidates.map((c) => c.trim()).filter((c) => c.length >= 2)));
}

async function queryNominatim(query: string): Promise<Coordinates | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 3000);
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`;
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const results = (await res.json()) as Array<{ lat?: string; lon?: string }>;
    const first = results?.[0];
    if (first?.lat && first?.lon) {
      const lat = Number(first.lat);
      const lng = Number(first.lon);
      if (isValidCoordPair(lat, lng)) return { lat, lng };
    }
  } catch {
    // Ignore abort/network errors
  } finally {
    window.clearTimeout(timer);
  }
  return null;
}

async function queryPhoton(query: string, bias?: Coordinates | null): Promise<Coordinates | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 3000);
  try {
    const biasParams = bias ? `&lat=${bias.lat}&lon=${bias.lng}` : "";
    const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=1${biasParams}`;
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      features?: Array<{ geometry?: { coordinates?: [number, number] } }>;
    };
    const coords = json.features?.[0]?.geometry?.coordinates;
    if (coords && coords.length >= 2) {
      const lng = Number(coords[0]);
      const lat = Number(coords[1]);
      if (isValidCoordPair(lat, lng)) return { lat, lng };
    }
  } catch {
    // Ignore abort/network errors
  } finally {
    window.clearTimeout(timer);
  }
  return null;
}

export async function geocodeAddress(
  address: string,
  bias?: Coordinates | null
): Promise<Coordinates | null> {
  const trimmed = address.trim();
  if (!trimmed) return null;

  const direct = parseCoordinates(trimmed);
  if (direct) return direct;

  const candidates = buildGeocodeCandidates(trimmed);
  for (const query of candidates) {
    const nom = await queryNominatim(query);
    if (nom) return nom;
  }
  for (const query of candidates) {
    const pho = await queryPhoton(query, bias);
    if (pho) return pho;
  }

  return null;
}

export function resolveSettingsCoords(
  settings: Pick<Settings, "address" | "mapLink" | "lat" | "lng">
): Coordinates | null {
  const fromLink = parseCoordinates(settings.mapLink || "");
  if (fromLink) return fromLink;

  const fromAddress = parseCoordinates(settings.address || "");
  if (fromAddress) return fromAddress;

  if (
    typeof settings.lat === "number" &&
    typeof settings.lng === "number" &&
    isValidCoordPair(settings.lat, settings.lng)
  ) {
    return { lat: settings.lat, lng: settings.lng };
  }

  return null;
}

export function haversineDistanceKm(a: Coordinates, b: Coordinates): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = sinLat * sinLat + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  const dist = 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return Math.round(dist * 10) / 10;
}

function estimateUrbanTravelMinutes(distanceKm: number, rawOsrmSeconds?: number): number {
  const osrmMin = rawOsrmSeconds ? Math.max(1, Math.round(rawOsrmSeconds / 60)) : 0;
  const speedKmH = distanceKm <= 15 ? 21 : 28;
  const realisticCityMin = Math.max(1, Math.round((distanceKm / speedKmH) * 60));
  return Math.max(osrmMin, realisticCityMin);
}

export async function fetchRoadRoute(from: Coordinates, to: Coordinates): Promise<RouteResult> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 4000);
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (res.ok) {
      const json = (await res.json()) as {
        routes?: Array<{
          distance?: number;
          duration?: number;
          geometry?: { coordinates?: [number, number][] };
        }>;
      };
      const route = json.routes?.[0];
      if (route?.geometry?.coordinates?.length && typeof route.distance === "number") {
        const coords: [number, number][] = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
        const distanceKm = Math.round((route.distance / 1000) * 10) / 10;
        const durationMin = estimateUrbanTravelMinutes(distanceKm, route.duration);
        return { coordinates: coords, distanceKm, durationMin, isEstimate: false };
      }
    }
  } catch {
    // Fall back to straight-line estimate below
  } finally {
    window.clearTimeout(timer);
  }

  const distanceKm = haversineDistanceKm(from, to);
  const durationMin = estimateUrbanTravelMinutes(distanceKm * 1.3);
  return {
    coordinates: [
      [from.lat, from.lng],
      [to.lat, to.lng],
    ],
    distanceKm,
    durationMin,
    isEstimate: true,
  };
}

export function buildDirectionsUrl(
  settings: Pick<Settings, "address" | "mapLink" | "lat" | "lng">,
  origin?: Coordinates | null,
  originText?: string
): string | undefined {
  const gymCoords = resolveSettingsCoords(settings);
  const addr = settings.address.trim();
  const originParam = origin
    ? `${origin.lat},${origin.lng}`
    : originText?.trim()
      ? encodeURIComponent(originText.trim())
      : undefined;
  const destParam = gymCoords
    ? `${gymCoords.lat},${gymCoords.lng}`
    : addr
      ? encodeURIComponent(addr)
      : undefined;

  if (originParam && destParam) {
    return `https://www.google.com/maps/dir/?api=1&origin=${originParam}&destination=${destParam}`;
  }

  if (addr) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr)}`;
  }

  if (gymCoords) {
    return `https://www.google.com/maps/search/?api=1&query=${gymCoords.lat},${gymCoords.lng}`;
  }

  if (settings.mapLink && isSafeHttpUrl(settings.mapLink)) {
    return settings.mapLink.trim();
  }

  return undefined;
}

const DEFAULT_EMBED_COORDS = "28.6317,77.2193";

/** Builds a keyless interactive Google Maps embed URL centered on the gym or showing directions. */
export function buildGoogleMapEmbedUrl(
  settings: Pick<Settings, "address" | "mapLink" | "lat" | "lng">,
  options?: {
    origin?: Coordinates | null;
    originText?: string;
  }
): string {
  const explicitCoords =
    parseCoordinates(settings.mapLink || "") || parseCoordinates(settings.address || "");
  const addr = settings.address.trim();
  const cachedCoords = resolveSettingsCoords(settings);
  const destStr = explicitCoords
    ? `${explicitCoords.lat},${explicitCoords.lng}`
    : addr
      ? addr
      : cachedCoords
        ? `${cachedCoords.lat},${cachedCoords.lng}`
        : DEFAULT_EMBED_COORDS;
  const originStr = options?.origin
    ? `${options.origin.lat},${options.origin.lng}`
    : options?.originText?.trim();

  if (originStr) {
    return `https://maps.google.com/maps?saddr=${encodeURIComponent(originStr)}&daddr=${encodeURIComponent(destStr)}&t=m&hl=en&output=embed`;
  }

  return `https://maps.google.com/maps?q=${encodeURIComponent(destStr)}&t=m&z=16&hl=en&ie=UTF8&iwloc=B&output=embed`;
}
