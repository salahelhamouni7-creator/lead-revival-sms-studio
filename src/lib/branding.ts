import type { CSSProperties } from "react";

export const BRAND_KEY = "deadlead_brand";
export type Brand = { on: boolean; name: string; color: string; logo: string };
export const DEFAULT_BRAND: Brand = { on: false, name: "", color: "#34d399", logo: "" };

export function validLogo(value: string): boolean {
  if (!value) return true;
  if (/^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(value)) return true;
  try { return new URL(value).protocol === "https:"; } catch { return false; }
}

export function restoreBrand(value: unknown): Brand {
  const b = value && typeof value === "object" ? value as Partial<Brand> : {};
  return {
    on: b.on === true,
    name: typeof b.name === "string" ? b.name : "",
    color: typeof b.color === "string" && /^#[a-f0-9]{6}$/i.test(b.color) ? b.color : DEFAULT_BRAND.color,
    logo: typeof b.logo === "string" && validLogo(b.logo) ? b.logo : "",
  };
}

// Agency-selected colors enter the theme only through semantic tokens.
export function brandStyle(brand: Brand): CSSProperties | undefined {
  if (!brand.on) return undefined;
  const rgb = [1, 3, 5].map((i) => parseInt(brand.color.slice(i, i + 2), 16) / 255);
  const linear = rgb.map((c) => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const luminance = (linear[0] ?? 0) * 0.2126 + (linear[1] ?? 0) * 0.7152 + (linear[2] ?? 0) * 0.0722;
  return { "--primary": brand.color, "--ring": brand.color, "--primary-foreground": luminance > 0.179 ? "var(--brand-ink)" : "var(--brand-paper)" } as CSSProperties;
}