import { describe, expect, it } from "vitest";
import { DEFAULT_BRAND, restoreBrand, validLogo, brandStyle } from "@/lib/branding";

describe("agency branding", () => {
  it("restores saved agency name, logo URL and primary color", () => {
    const saved = { on: true, name: "Salah Agency", logo: "https://example.com/logo.png", color: "#ffcc00" };
    expect(restoreBrand(JSON.parse(JSON.stringify(saved)))).toEqual(saved);
    expect(brandStyle(saved)).toMatchObject({ "--primary": "#ffcc00" });
    expect(brandStyle({ ...saved, on: false })).toBeUndefined();
  });
  it("supports uploaded raster logos while rejecting unsafe URLs and invalid saved colors", () => {
    expect(validLogo("data:image/png;base64,aGVsbG8=")).toBe(true);
    expect(validLogo("javascript:alert(1)")).toBe(false);
    expect(validLogo("http://example.com/logo.png")).toBe(false);
    expect(restoreBrand({ color: "not-a-color", logo: "javascript:alert(1)" })).toEqual(DEFAULT_BRAND);
  });
});