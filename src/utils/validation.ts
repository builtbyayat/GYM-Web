export function extractDigits(raw: string): string {
  return raw.replace(/\D/g, "");
}

export function isValidPhone(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (!/^[+\d][\d\s\-()]{7,}$/.test(trimmed)) return false;
  const digits = extractDigits(trimmed);
  if (digits.length < 10 || digits.length > 15) return false;
  if (/^(\d)\1+$/.test(digits)) return false;
  return true;
}

export function isSafeHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function clampRating(value: unknown): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return 5;
  return Math.min(5, Math.max(1, Math.round(num)));
}

export function needsCountryCodeHint(whatsapp: string): boolean {
  const trimmed = whatsapp.trim();
  if (!trimmed) return false;
  const digits = extractDigits(trimmed);
  return digits.length === 10 && !trimmed.startsWith("+");
}
