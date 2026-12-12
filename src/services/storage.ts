import type { EnquiryForm, ProgramId, ReviewRecord, ReviewValue, Settings } from "../types";
import { clampRating } from "../utils/validation";

const STORAGE_KEYS = {
  settings: "gym_premium_business_settings",
  reviews: "gym_premium_reviews",
  enquiries: "gym_premium_enquiries",
} as const;

export const emptySettings: Settings = {
  brandName: "",
  address: "",
  mapLink: "",
  hours: "",
  phone: "",
  whatsapp: "",
  instagram: "",
};

const API_ENDPOINT = (import.meta.env.VITE_API_ENDPOINT as string | undefined)?.trim() || "";

async function callRemoteApi<T>(action: string, args: Record<string, unknown>): Promise<T> {
  const res = await fetch(API_ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ action, args }),
  });
  const json = (await res.json().catch(() => ({}))) as { error?: string; data?: T };
  if (!res.ok || json.error) {
    throw new Error(json.error || `Request failed (${res.status})`);
  }
  return json.data as T;
}

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocalJson<T>(key: string, value: T): void {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function sanitizeSettings(raw: Partial<Settings> | null | undefined): Settings {
  return {
    brandName: typeof raw?.brandName === "string" ? raw.brandName : "",
    address: typeof raw?.address === "string" ? raw.address : "",
    mapLink: typeof raw?.mapLink === "string" ? raw.mapLink : "",
    lat: typeof raw?.lat === "number" && Number.isFinite(raw.lat) ? raw.lat : undefined,
    lng: typeof raw?.lng === "number" && Number.isFinite(raw.lng) ? raw.lng : undefined,
    hours: typeof raw?.hours === "string" ? raw.hours : "",
    phone: typeof raw?.phone === "string" ? raw.phone : "",
    whatsapp: typeof raw?.whatsapp === "string" ? raw.whatsapp : "",
    instagram: typeof raw?.instagram === "string" ? raw.instagram : "",
  };
}

function sanitizeReviews(raw: unknown): ReviewRecord[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is ReviewRecord => Boolean(item && typeof item === "object" && "id" in item && "value" in item))
    .map((item) => {
      const val = (item.value || {}) as Partial<ReviewValue>;
      return {
        id: String(item.id),
        value: {
          name: typeof val.name === "string" ? val.name : "Member",
          program: typeof val.program === "string" ? val.program : "Strength Training",
          rating: clampRating(val.rating),
          message: typeof val.message === "string" ? val.message : "",
          lang: val.lang === "hi" ? ("hi" as const) : ("en" as const),
          createdLabel: typeof val.createdLabel === "string" ? val.createdLabel : "",
        },
      };
    })
    .filter((item) => item.value.message.trim().length > 0);
}

export async function loadInitialData(): Promise<{
  settings: Settings;
  settingsId: string | null;
  reviews: ReviewRecord[];
}> {
  if (API_ENDPOINT) {
    const [s, r] = await Promise.all([
      callRemoteApi<{ records?: { id: string; value: Partial<Settings> }[] }>("records.list", {
        collection: "business_settings",
      }),
      callRemoteApi<{ records?: unknown }>("records.list", { collection: "reviews" }),
    ]);
    const first = s.records?.[0];
    return {
      settings: sanitizeSettings(first?.value),
      settingsId: first?.id ?? null,
      reviews: sanitizeReviews(r.records),
    };
  }

  const localSettings = readLocalJson<{ id: string; value: Partial<Settings> } | null>(STORAGE_KEYS.settings, null);
  const localReviews = readLocalJson<unknown>(STORAGE_KEYS.reviews, []);
  return {
    settings: sanitizeSettings(localSettings?.value),
    settingsId: localSettings?.id ?? null,
    reviews: sanitizeReviews(localReviews),
  };
}

export async function persistSettings(
  nextSettings: Settings,
  settingsId: string | null
): Promise<{ id: string; value: Settings }> {
  const clean = sanitizeSettings(nextSettings);

  if (API_ENDPOINT) {
    if (settingsId) {
      const rec = await callRemoteApi<{ value: Partial<Settings> }>("records.replace", {
        collection: "business_settings",
        id: settingsId,
        value: clean,
      });
      return { id: settingsId, value: sanitizeSettings(rec.value) };
    }
    const rec = await callRemoteApi<{ id: string; value: Partial<Settings> }>("records.create", {
      collection: "business_settings",
      value: clean,
      idempotency_key: `settings-${Date.now()}`,
    });
    return { id: rec.id, value: sanitizeSettings(rec.value) };
  }

  const id = settingsId || `settings-${Date.now()}`;
  const record = { id, value: clean };
  writeLocalJson(STORAGE_KEYS.settings, record);
  return record;
}

export async function persistReview(value: ReviewValue): Promise<ReviewRecord> {
  const cleanValue: ReviewValue = {
    ...value,
    name: value.name.trim(),
    message: value.message.trim(),
    rating: clampRating(value.rating),
  };

  if (API_ENDPOINT) {
    const rec = await callRemoteApi<ReviewRecord>("records.create", {
      collection: "reviews",
      value: cleanValue,
      idempotency_key: `review-${Date.now()}-${Math.random()}`,
    });
    return sanitizeReviews([rec])[0];
  }

  const record: ReviewRecord = {
    id: `review-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    value: cleanValue,
  };
  const existing = sanitizeReviews(readLocalJson<unknown>(STORAGE_KEYS.reviews, []));
  writeLocalJson(STORAGE_KEYS.reviews, [record, ...existing]);
  return record;
}

export async function persistEnquiry(
  form: EnquiryForm,
  programs: ProgramId[],
  messageText: string
): Promise<void> {
  const payload = {
    ...form,
    programs,
    messageText,
    createdAt: new Date().toISOString(),
  };

  if (API_ENDPOINT) {
    await callRemoteApi("records.create", {
      collection: "enquiries",
      value: payload,
      idempotency_key: `enquiry-${Date.now()}-${Math.random()}`,
    });
    return;
  }

  const existing = readLocalJson<unknown[]>(STORAGE_KEYS.enquiries, []);
  const next = Array.isArray(existing) ? existing : [];
  writeLocalJson(STORAGE_KEYS.enquiries, [{ id: `enq-${Date.now()}`, value: payload }, ...next]);
}
