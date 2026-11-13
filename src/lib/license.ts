import { useEffect, useState } from "react";

const KEY = "deadlead_license";
const EVT = "deadlead-license";

export type LicensePlan = "lifetime";
export type LicenseSource = "appsumo" | "manual";

export type LicenseRecord = {
  code: string;
  at: number;
  plan: LicensePlan;
  source: LicenseSource;
};

/** AppSumo lifetime deal codes: AS-LEAD-XXXXX-XXXXX (5 alphanumeric chars per block). */
const APPSUMO_RE = /^AS-LEAD-[A-Z0-9]{5}-[A-Z0-9]{5}$/;
const LEGACY_RE = /^(FAST|DOPA|DEAD)-/;

export function normalizeCode(raw: string): string {
  return raw.trim().toUpperCase();
}

export function isAppSumoCode(raw: string): boolean {
  return APPSUMO_RE.test(normalizeCode(raw));
}

export function isValidCode(raw: string): boolean {
  const code = normalizeCode(raw);
  if (!code) return false;
  if (APPSUMO_RE.test(code)) return true;
  if (LEGACY_RE.test(code)) return true;
  return code.length >= 8;
}

export function licenseRecord(): LicenseRecord | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LicenseRecord> | null;
    const code = typeof parsed?.code === "string" && parsed.code ? parsed.code : null;
    if (!code) return null;
    return {
      code,
      at: typeof parsed?.at === "number" ? parsed.at : 0,
      plan: "lifetime",
      source: parsed?.source === "appsumo" ? "appsumo" : "manual",
    };
  } catch {
    return null;
  }
}

export function redeemCode(raw: string): boolean {
  const code = normalizeCode(raw);
  if (!isValidCode(code)) return false;
  const record: LicenseRecord = {
    code,
    at: Date.now(),
    plan: "lifetime",
    source: isAppSumoCode(code) ? "appsumo" : "manual",
  };
  localStorage.setItem(KEY, JSON.stringify(record));
  window.dispatchEvent(new Event(EVT));
  return true;
}

export function deactivate() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVT));
}

export function useLicense() {
  const [record, setRecord] = useState<LicenseRecord | null>(null);
  useEffect(() => {
    const read = () => setRecord(licenseRecord());
    read();
    window.addEventListener(EVT, read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener(EVT, read);
      window.removeEventListener("storage", read);
    };
  }, []);
  return {
    active: !!record,
    code: record?.code ?? null,
    record,
    isAppSumo: record?.source === "appsumo",
  };
}
