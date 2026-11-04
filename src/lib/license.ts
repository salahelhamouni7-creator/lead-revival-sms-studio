import { useEffect, useState } from "react";

const KEY = "deadlead_license";
const EVT = "deadlead-license";

export function isValidCode(raw: string): boolean {
  const code = raw.trim().toUpperCase();
  if (/^(FAST|DOPA|DEAD)-/.test(code)) return true;
  return code.length >= 8;
}

export function redeemCode(raw: string): boolean {
  if (!isValidCode(raw)) return false;
  localStorage.setItem(KEY, JSON.stringify({ code: raw.trim().toUpperCase(), at: Date.now() }));
  window.dispatchEvent(new Event(EVT));
  return true;
}

export function deactivate() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVT));
}

export function useLicense() {
  const [code, setCode] = useState<string | null>(null);
  useEffect(() => {
    const read = () => {
      try { setCode(JSON.parse(localStorage.getItem(KEY) ?? "null")?.code ?? null); } catch { setCode(null); }
    };
    read();
    window.addEventListener(EVT, read);
    window.addEventListener("storage", read);
    return () => { window.removeEventListener(EVT, read); window.removeEventListener("storage", read); };
  }, []);
  return { active: !!code, code };
}
