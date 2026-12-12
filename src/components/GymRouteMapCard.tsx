import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Clock, Crosshair, ExternalLink, MapPin, Navigation, Route, Settings } from "lucide-react";
import type { Lang, Settings as SettingsType } from "../types";
import type { TranslationDict } from "../i18n/translations";
import {
  buildDirectionsUrl,
  fetchRoadRoute,
  geocodeAddress,
  resolveSettingsCoords,
  type Coordinates,
  type RouteResult,
} from "../utils/maps";
import { InteractiveActionButton } from "./InteractiveActionButton";

interface GymRouteMapCardProps {
  lang: Lang;
  t: TranslationDict;
  brandName: string;
  settings: SettingsType;
  onOpenSettings: () => void;
}

const DEFAULT_DEMO_COORDS: Coordinates = { lat: 28.6317, lng: 77.2193 };

function escapeLogoChar(name: string): string {
  const ch = (name.trim().charAt(0) || "G").toUpperCase();
  return /^[A-Z0-9]$/.test(ch) ? ch : "G";
}

export function GymRouteMapCard({
  lang,
  t,
  brandName,
  settings,
  onOpenSettings,
}: GymRouteMapCardProps) {
  const mapBoxRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const [startQuery, setStartQuery] = useState("");
  const [userCoords, setUserCoords] = useState<Coordinates | null>(null);
  const [fallbackGymCoords, setFallbackGymCoords] = useState<Coordinates | null>(null);
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);

  const gymCoords = resolveSettingsCoords(settings) ?? fallbackGymCoords;
  const hasAddress = Boolean(settings.address.trim() || gymCoords);
  const activeGymPoint = gymCoords ?? DEFAULT_DEMO_COORDS;
  const openMapUrl = buildDirectionsUrl(settings, userCoords);
  const logoLetter = escapeLogoChar(brandName);

  // Initialize Leaflet map once
  useEffect(() => {
    const el = mapBoxRef.current;
    if (!el || mapInstanceRef.current) return;

    try {
      const map = L.map(el, {
        center: [activeGymPoint.lat, activeGymPoint.lng],
        zoom: 14,
        zoomControl: false,
        scrollWheelZoom: false,
      });

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);

      L.control.zoom({ position: "bottomright" }).addTo(map);

      const group = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
      layerGroupRef.current = group;

      return () => {
        map.remove();
        mapInstanceRef.current = null;
        layerGroupRef.current = null;
      };
    } catch {
      return undefined;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setFallbackGymCoords(null);
  }, [settings.address, settings.mapLink]);

  // Re-calculate route if gymCoords updates while userCoords is already known
  useEffect(() => {
    if (!userCoords || !gymCoords) return;
    let active = true;
    (async () => {
      const res = await fetchRoadRoute(userCoords, gymCoords);
      if (active) setRoute(res);
    })();
    return () => {
      active = false;
    };
  }, [userCoords, gymCoords?.lat, gymCoords?.lng]);

  // Sync markers and route polyline onto Leaflet layer group
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    const gymIcon = L.divIcon({
      className: "",
      iconSize: [40, 40],
      iconAnchor: [20, 20],
      html: `<div style="width:40px;height:40px;border-radius:12px;background:#E11D48;color:#FFFFFF;border:2px solid #FFFFFF;display:grid;place-items:center;font-weight:900;font-size:17px;box-shadow:0 0 24px rgba(225,29,72,0.65);">${logoLetter}</div>`,
    });

    L.marker([activeGymPoint.lat, activeGymPoint.lng], { icon: gymIcon }).addTo(group);

    if (userCoords) {
      const userIcon = L.divIcon({
        className: "",
        iconSize: [20, 20],
        iconAnchor: [10, 10],
        html: `<div style="width:20px;height:20px;border-radius:9999px;background:#F59E0B;border:3px solid #FFFFFF;box-shadow:0 0 18px rgba(245,158,11,0.8);"></div>`,
      });
      L.marker([userCoords.lat, userCoords.lng], { icon: userIcon }).addTo(group);

      const linePoints = route?.coordinates ?? [
        [userCoords.lat, userCoords.lng],
        [activeGymPoint.lat, activeGymPoint.lng],
      ];

      const polyline = L.polyline(linePoints, {
        color: "#E11D48",
        weight: 4,
        opacity: 0.95,
      }).addTo(group);

      map.fitBounds(polyline.getBounds(), { padding: [36, 36], maxZoom: 15 });
    } else {
      map.setView([activeGymPoint.lat, activeGymPoint.lng], 14, { animate: true });
    }
  }, [activeGymPoint.lat, activeGymPoint.lng, logoLetter, userCoords, route]);

  const calculateRouteFrom = async (origin: Coordinates) => {
    setBusy(true);
    setMapError(null);
    try {
      let target = gymCoords;
      if (!target && settings.address.trim()) {
        target = await geocodeAddress(settings.address);
        if (target) setFallbackGymCoords(target);
      }
      if (!target) {
        setMapError(settings.address.trim() ? t.mapGymCoordsMissing : t.mapNoAddressMsg);
        return;
      }
      setUserCoords(origin);
      const nextRoute = await fetchRoadRoute(origin, target);
      setRoute(nextRoute);
    } finally {
      setBusy(false);
    }
  };

  const handleUseGps = () => {
    if (!hasAddress) {
      setMapError(t.mapNoAddressMsg);
      return;
    }
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setMapError(t.mapGpsDenied);
      return;
    }
    setBusy(true);
    setMapError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        calculateRouteFrom({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      () => {
        setBusy(false);
        setMapError(t.mapGpsDenied);
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const handleFindManualRoute = async () => {
    if (!hasAddress) {
      setMapError(t.mapNoAddressMsg);
      return;
    }
    if (!startQuery.trim()) {
      handleUseGps();
      return;
    }
    setBusy(true);
    setMapError(null);
    const coords = await geocodeAddress(startQuery, gymCoords);
    if (!coords) {
      setBusy(false);
      setMapError(t.mapStartNotFound);
      return;
    }
    await calculateRouteFrom(coords);
  };

  return (
    <div className="relative z-10 flex h-full flex-col justify-between rounded-2xl border border-zinc-800 bg-[#121318] p-5 shadow-[0_25px_70px_rgba(0,0,0,0.8)] hover:z-20 focus-within:z-20 sm:p-6">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-0.5 rounded-t-2xl bg-gradient-to-r from-[#E11D48] via-[#F59E0B] to-[#E11D48]" />

      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#F59E0B]">
            <Route className="h-4 w-4 text-[#E11D48]" aria-hidden="true" />
            {t.mapCardEyebrow}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-[#070709] px-2.5 py-1 text-[11px] font-bold text-zinc-200">
            <span className="grid h-4 w-4 place-items-center rounded bg-[#E11D48] text-[10px] font-black text-white">
              {logoLetter}
            </span>
            <span className="max-w-[130px] truncate">{brandName}</span>
          </span>
        </div>

        <h1 className="display mt-2 text-2xl font-black text-white sm:text-3xl">{t.mapCardTitle}</h1>

        <div className="relative isolate z-0 mt-4 overflow-hidden rounded-xl border border-zinc-800 bg-[#070709]">
          <div ref={mapBoxRef} className="h-52 w-full sm:h-60" aria-label={t.mapCardTitle} />

          {!hasAddress && (
            <div className="absolute inset-0 z-[400] flex flex-col items-center justify-center bg-[#070709]/85 p-4 text-center backdrop-blur-sm">
              <MapPin className="h-6 w-6 text-[#F59E0B]" aria-hidden="true" />
              <p className="mt-2 max-w-xs text-xs font-medium leading-relaxed text-zinc-300">
                {t.mapNoAddressMsg}
              </p>
              <button
                type="button"
                onClick={onOpenSettings}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#E11D48] px-4 py-2 text-xs font-extrabold text-white shadow-md hover:bg-[#BE123C]"
              >
                <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.mapAddAddressCta}</span>
              </button>
            </div>
          )}
        </div>

        <form
          className="mt-4 flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            handleFindManualRoute();
          }}
        >
          <input
            value={startQuery}
            onChange={(e) => {
              setStartQuery(e.target.value);
              if (mapError) setMapError(null);
            }}
            placeholder={t.mapFromPlaceholder}
            aria-label={t.mapFromPlaceholder}
            className="min-w-0 flex-1 rounded-xl border border-zinc-700 bg-[#070709] px-3 py-2 text-xs text-white placeholder:text-zinc-500 sm:text-sm"
          />
          <InteractiveActionButton
            lang={lang}
            purpose={t.ttShowRoutePurpose}
            benefit={t.ttShowRouteBenefit}
            type="submit"
            align="center"
            disabled={busy}
            className="press rounded-xl bg-white px-3.5 py-2 text-xs font-extrabold text-[#070709] transition-colors hover:bg-zinc-200 disabled:opacity-50"
          >
            {t.mapFindRoute}
          </InteractiveActionButton>

          <InteractiveActionButton
            lang={lang}
            purpose={t.ttUseGpsPurpose}
            benefit={t.ttUseGpsBenefit}
            align="right"
            onClick={handleUseGps}
            disabled={busy}
            className="press inline-flex items-center gap-1 rounded-xl bg-[#E11D48] px-3.5 py-2 text-xs font-extrabold text-white shadow-md hover:bg-[#BE123C] disabled:opacity-50"
          >
            <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.mapUseMyLocation}</span>
          </InteractiveActionButton>
        </form>

        {busy && <p className="mt-2 text-xs font-medium text-[#F59E0B]">{t.mapLocating}</p>}
        {mapError && (
          <p role="alert" className="mt-2 text-xs font-medium text-rose-400">
            {mapError}
          </p>
        )}
        {!busy && !mapError && hasAddress && !route && (
          <p className="mt-2 text-xs text-zinc-400">{t.mapTapGpsHint}</p>
        )}
      </div>

      <div className="mt-4 space-y-3 border-t border-zinc-800 pt-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-zinc-800 bg-[#070709] px-3.5 py-2.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-400">
              <Navigation className="h-3 w-3 text-[#E11D48]" aria-hidden="true" />
              {t.mapDistance}
            </p>
            <p className="display mt-0.5 text-lg font-black text-white">
              {route ? `${route.distanceKm} km` : "— km"}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-[#070709] px-3.5 py-2.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-400">
              <Clock className="h-3 w-3 text-[#F59E0B]" aria-hidden="true" />
              {t.mapEstTime}
            </p>
            <p className="display mt-0.5 text-lg font-black text-[#F59E0B]">
              {route ? `${route.durationMin} min` : "— min"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="min-w-0 flex-1 truncate text-xs font-medium text-zinc-400">
            <MapPin className="mr-1 inline h-3.5 w-3.5 text-[#E11D48]" aria-hidden="true" />
            {settings.address.trim() || t.placeholderAddress}
          </p>

          <InteractiveActionButton
            lang={lang}
            purpose={t.ttOpenMapPurpose}
            benefit={t.ttOpenMapBenefit}
            align="right"
            href={openMapUrl}
            target={openMapUrl ? "_blank" : undefined}
            rel={openMapUrl ? "noopener noreferrer" : undefined}
            ariaDisabled={!openMapUrl}
            onClick={(e) => {
              if (!openMapUrl) {
                e.preventDefault();
                onOpenSettings();
              }
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition-colors ${
              openMapUrl
                ? "bg-[#F59E0B] text-[#070709] shadow-md hover:bg-amber-400"
                : "border border-zinc-700 bg-[#1A1C24] text-zinc-300 hover:border-zinc-500"
            }`}
          >
            <span>{t.mapOpenMaps}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </InteractiveActionButton>
        </div>
      </div>
    </div>
  );
}
