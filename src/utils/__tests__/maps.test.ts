import { describe, expect, it, vi } from "vitest";
import {
  buildDirectionsUrl,
  buildGeocodeCandidates,
  buildGoogleMapEmbedUrl,
  fetchRoadRoute,
  haversineDistanceKm,
  parseCoordinates,
} from "../maps";

describe("maps utilities", () => {
  it("parses coordinates from raw pairs and Google Maps URLs", () => {
    expect(parseCoordinates("28.6317, 77.2193")).toEqual({ lat: 28.6317, lng: 77.2193 });
    expect(parseCoordinates("https://www.google.com/maps/place/Gym/@28.6315,77.2167,17z")).toEqual({
      lat: 28.6315,
      lng: 77.2167,
    });
    expect(
      parseCoordinates("https://www.google.com/maps/place/Gym/@28.63,77.21,17z/data=!3m1!4b1!4m6!3m5!1s0x0!8m2!3d28.6322!4d77.2188")
    ).toEqual({ lat: 28.6322, lng: 77.2188 });
    expect(parseCoordinates("0, 0")).toBeNull();
    expect(parseCoordinates("Connaught Place")).toBeNull();
  });

  it("generates smart fallback candidates for unstructured Indian addresses", () => {
    const candidates1 = buildGeocodeCandidates("98/179 nazir bagh becon gunj kanpur");
    expect(candidates1).toContain("nazir bagh kanpur");
    expect(candidates1).toContain("kanpur");

    const candidates2 = buildGeocodeCandidates("kanpur, 98/179 nazir gabh");
    expect(candidates2).toContain("kanpur");
  });

  it("computes haversine distance and falls back gracefully when OSRM fails", async () => {
    const a = { lat: 28.6317, lng: 77.2193 };
    const b = { lat: 28.5355, lng: 77.251 };
    const km = haversineDistanceKm(a, b);
    expect(km).toBeGreaterThan(9);
    expect(km).toBeLessThan(13);

    const spy = vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("offline"));
    const fallback = await fetchRoadRoute(a, b);
    expect(fallback.isEstimate).toBe(true);
    expect(fallback.distanceKm).toBe(km);
    expect(fallback.durationMin).toBeGreaterThan(0);
    expect(fallback.coordinates).toHaveLength(2);
    spy.mockRestore();
  });

  it("builds Google Maps directions URL with origin when provided", () => {
    expect(
      buildDirectionsUrl({
        address: "MG Road, Bengaluru",
        mapLink: "",
      })
    ).toBe("https://www.google.com/maps/search/?api=1&query=MG%20Road%2C%20Bengaluru");

    expect(
      buildDirectionsUrl(
        {
          address: "MG Road, Bengaluru",
          mapLink: "",
          lat: 12.9756,
          lng: 77.6066,
        },
        { lat: 12.9784, lng: 77.6408 }
      )
    ).toBe("https://www.google.com/maps/dir/?api=1&origin=12.9784,77.6408&destination=12.9756,77.6066");
  });

  it("builds Google Maps embed URLs preferring exact address over cached geocode, or explicit coordinates", () => {
    const pinUrl = buildGoogleMapEmbedUrl({
      address: "98/179 Nazir Bagh Becon Gunj Kanpur",
      mapLink: "",
      lat: 26.4892,
      lng: 80.3174,
    });
    expect(pinUrl).toContain("https://maps.google.com/maps?q=98%2F179");
    expect(pinUrl).toContain("t=m");
    expect(pinUrl).toContain("output=embed");

    const explicitRouteUrl = buildGoogleMapEmbedUrl(
      {
        address: "98/179 Nazir Bagh Becon Gunj Kanpur",
        mapLink: "26.4699, 80.3319",
      },
      {
        origin: { lat: 26.4499, lng: 80.3319 },
      }
    );
    expect(explicitRouteUrl).toContain("saddr=");
    expect(explicitRouteUrl).toContain("daddr=26.4699%2C80.3319");
    expect(explicitRouteUrl).toContain("output=embed");
  });
});
