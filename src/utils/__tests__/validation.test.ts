import { describe, expect, it } from "vitest";
import {
  clampRating,
  extractDigits,
  isSafeHttpUrl,
  isValidPhone,
  needsCountryCodeHint,
} from "../validation";

describe("validation helpers", () => {
  it("validates real phone numbers and rejects invalid/spam strings", () => {
    expect(isValidPhone("9876543210")).toBe(true);
    expect(isValidPhone("+91 98765 43210")).toBe(true);
    expect(isValidPhone("1-------")).toBe(false);
    expect(isValidPhone("12345")).toBe(false);
    expect(isValidPhone("0000000000")).toBe(false);
    expect(isValidPhone("")).toBe(false);
  });

  it("allows only http/https URLs and blocks javascript/data schemes", () => {
    expect(isSafeHttpUrl("https://instagram.com/gympremium")).toBe(true);
    expect(isSafeHttpUrl("http://example.com")).toBe(true);
    expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpUrl("data:text/html,<script>alert(1)</script>")).toBe(false);
    expect(isSafeHttpUrl("not-a-url")).toBe(false);
  });

  it("clamps review ratings safely between 1 and 5", () => {
    expect(clampRating(-3)).toBe(1);
    expect(clampRating(0)).toBe(1);
    expect(clampRating(4.6)).toBe(5);
    expect(clampRating(12)).toBe(5);
    expect(clampRating("abc")).toBe(5);
  });

  it("detects 10-digit WhatsApp numbers missing country code", () => {
    expect(needsCountryCodeHint("9876543210")).toBe(true);
    expect(needsCountryCodeHint("+919876543210")).toBe(false);
    expect(needsCountryCodeHint("")).toBe(false);
    expect(extractDigits("+91 98765-43210")).toBe("919876543210");
  });
});
