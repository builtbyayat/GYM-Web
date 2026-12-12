import { useEffect, useState } from "react";
import {
  Clock,
  Crosshair,
  ExternalLink,
  MapPin,
  Navigation,
  Route,
  Settings,
} from "lucide-react";
import type { Lang, Settings as SettingsType } from "../types";
import type { TranslationDict } from "../i18n/translations";
import {
  buildDirectionsUrl,
  buildGoogleMapEmbedUrl,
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
  const [startQuery, setStartQuery] = useState("");
  const [submittedStartText, setSubmittedStartText] = useState("");
  const [userCoords, setUserCoords] = useState<Coordinates | null>(null);
  const [fallbackGymCoords, setFallbackGymCoords] = useState<Coordinates | null>(null);
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);

  const gymCoords = resolveSettingsCoords(settings) ?? fallbackGymCoords;
  const hasAddress = Boolean(settings.address.trim() || gymCoords);
  const openMapUrl = buildDirectionsUrl(settings, userCoords, submittedStartText);
  const embedUrl = buildGoogleMapEmbedUrl(settings, {
    origin: userCoords,
    originText: submittedStartText,
  });
  const logoLetter = escapeLogoChar(brandName);

  useEffect(() => {
    setFallbackGymCoords(null);
  }, [settings.address, settings.mapLink]);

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

  const calculateRouteFrom = async (origin: Coordinates) => {
    setBusy(true);
    setMapError(null);
    try {
      setUserCoords(origin);
      let target = gymCoords;
      if (!target && settings.address.trim()) {
        target = await geocodeAddress(settings.address, origin);
        if (target) setFallbackGymCoords(target);
      }
      if (!target) {
        setRoute(null);
        return;
      }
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
        setSubmittedStartText("");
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
    const query = startQuery.trim();
    if (!query) {
      handleUseGps();
      return;
    }
    setBusy(true);
    setMapError(null);
    setSubmittedStartText(query);
    setUserCoords(null);
    const coords = await geocodeAddress(query, gymCoords);
    if (!coords) {
      setBusy(false);
      setRoute(null);
      setMapError(t.mapStartNotFound);
      return;
    }
    await calculateRouteFrom(coords);
  };

  return (
    <div className="relative z-10 flex h-full flex-col justify-between rounded-2xl border border-zinc-800 bg-[#121318] p-4 shadow-[0_25px_70px_rgba(0,0,0,0.8)] hover:z-20 focus-within:z-20 sm:p-6">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-0.5 rounded-t-2xl bg-gradient-to-r from-[#E11D48] via-[#F59E0B] to-[#E11D48]" />

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#F59E0B] sm:text-xs">
            <Route className="h-3.5 w-3.5 text-[#E11D48] sm:h-4 sm:w-4" aria-hidden="true" />
            {t.mapCardEyebrow}
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-[#070709] px-2.5 py-1 text-[11px] font-bold text-zinc-200">
            <span className="grid h-4 w-4 place-items-center rounded bg-[#E11D48] text-[10px] font-black text-white">
              {logoLetter}
            </span>
            <span className="max-w-[110px] truncate">{brandName}</span>
          </span>
        </div>

        <h1 className="display mt-2 text-xl font-black text-white sm:text-3xl">{t.mapCardTitle}</h1>

        <div className="relative mt-3 overflow-hidden rounded-xl border border-zinc-800 bg-[#0d0f14] sm:mt-4">
          <iframe
            key={embedUrl}
            title={t.mapCardTitle}
            src={embedUrl}
            className="block h-52 w-full border-0 sm:h-64"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />

          {!hasAddress && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#070709]/85 p-4 text-center backdrop-blur-sm">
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
          className="mt-3.5 space-y-2 sm:flex sm:items-center sm:gap-2 sm:space-y-0"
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
            className="w-full min-w-0 rounded-xl border border-zinc-700 bg-[#070709] px-3 py-2.5 text-xs text-white placeholder:text-zinc-500 sm:flex-1 sm:text-sm"
          />
          <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
            <InteractiveActionButton
              lang={lang}
              purpose={t.ttShowRoutePurpose}
              benefit={t.ttShowRouteBenefit}
              type="submit"
              align="center"
              hideMobileInfo
              wrapperClassName="w-full sm:w-auto"
              disabled={busy}
              className="press flex w-full items-center justify-center rounded-xl bg-white px-3.5 py-2.5 text-xs font-extrabold text-[#070709] transition-colors hover:bg-zinc-200 disabled:opacity-50"
            >
              {t.mapFindRoute}
            </InteractiveActionButton>

            <InteractiveActionButton
              lang={lang}
              purpose={t.ttUseGpsPurpose}
              benefit={t.ttUseGpsBenefit}
              align="right"
              hideMobileInfo
              wrapperClassName="w-full sm:w-auto"
              onClick={handleUseGps}
              disabled={busy}
              className="press flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#E11D48] px-3.5 py-2.5 text-xs font-extrabold text-white shadow-md hover:bg-[#BE123C] disabled:opacity-50"
            >
              <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.mapUseMyLocation}</span>
            </InteractiveActionButton>
          </div>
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

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="min-w-0 flex-1 truncate text-xs font-medium text-zinc-400">
            <MapPin className="mr-1 inline h-3.5 w-3.5 text-[#E11D48]" aria-hidden="true" />
            {settings.address.trim() || t.placeholderAddress}
          </p>

          <InteractiveActionButton
            lang={lang}
            purpose={t.ttOpenMapPurpose}
            benefit={t.ttOpenMapBenefit}
            align="right"
            hideMobileInfo
            wrapperClassName="w-full sm:w-auto"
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
            className={`flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-extrabold transition-colors sm:w-auto sm:py-2 ${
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
