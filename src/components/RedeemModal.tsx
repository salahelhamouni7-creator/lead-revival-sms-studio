import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  deactivate,
  isAppSumoCode,
  normalizeCode,
  redeemCode,
  useLicense,
  type LicenseRecord,
} from "@/lib/license";

const UNLOCKED = [
  "Unlimited dead-lead campaigns",
  "Full 9-word SMS template engine",
  "Reactivation Campaign CSV export (Twilio / HighLevel)",
  "White-label agency branding + Client ROI PDF report",
];

export function RedeemButton() {
  const { active, code, isAppSumo } = useLicense();
  const [open, setOpen] = useState(false);
  const [val, setVal] = useState("");
  const [err, setErr] = useState("");
  const [justUnlocked, setJustUnlocked] = useState<LicenseRecord | null>(null);

  const close = () => {
    setOpen(false);
    setErr("");
    setVal("");
    setJustUnlocked(null);
  };

  const submit = () => {
    const raw = val.trim();
    if (!raw) {
      setErr("Enter your license code to activate.");
      return;
    }
    if (!redeemCode(raw)) {
      setErr(
        "That code isn't valid. Use an AppSumo code like AS-LEAD-ABCDE-FGHIJ, or a FAST-, DOPA- or DEAD- code of at least 8 characters.",
      );
      return;
    }
    const saved = normalizeCode(raw);
    const appsumo = isAppSumoCode(saved);
    setErr("");
    setVal("");
    setJustUnlocked({
      code: saved,
      at: Date.now(),
      plan: "lifetime",
      source: appsumo ? "appsumo" : "manual",
    });
    toast.success("Lifetime Access unlocked", {
      description: appsumo
        ? `AppSumo code ${saved} is active on this device.`
        : `Code ${saved} is active on this device.`,
    });
  };

  const shown = justUnlocked ?? null;
  const showConfirmation = !!shown && (!active || !!justUnlocked);

  return (
    <>
      {active ? (
        <button
          onClick={() => setOpen(true)}
          className="rounded-full border border-gold/60 bg-gold/15 px-3 py-1 text-xs font-bold text-gold"
        >
          ★ PRO / AGENCY UNLOCKED
        </button>
      ) : (
        <button onClick={() => setOpen(true)} className="btn-ghost !px-3 !py-1.5 text-sm">
          Redeem Code
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-background/80 p-4 backdrop-blur"
          onClick={close}
        >
          <div className="panel w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            {showConfirmation && shown ? (
              <>
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/20 text-lg text-primary">
                    ✓
                  </span>
                  <h2 className="text-xl font-bold">Lifetime Access unlocked</h2>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">
                  {shown.source === "appsumo" ? "AppSumo license verified" : "License verified"} · code{" "}
                  <span className="font-mono text-primary">{shown.code}</span> is now activated on this
                  device.
                </p>
                <ul className="mt-4 space-y-1.5 text-sm">
                  {UNLOCKED.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <span className="mt-0.5 text-primary">✓</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex gap-2">
                  <Link to="/dashboard" onClick={close} className="btn-primary flex-1 text-sm">
                    Go to Dashboard
                  </Link>
                  <button onClick={close} className="btn-ghost flex-1 text-sm">
                    Close
                  </button>
                </div>
              </>
            ) : active ? (
              <>
                <h2 className="text-xl font-bold">Lifetime Access active</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {isAppSumo ? "AppSumo license" : "License"}{" "}
                  <span className="font-mono text-primary">{code}</span> is activated on this device.
                </p>
                <div className="mt-5 flex gap-2">
                  <button
                    onClick={() => {
                      deactivate();
                      setJustUnlocked(null);
                      setOpen(false);
                    }}
                    className="btn-ghost flex-1 text-sm"
                  >
                    Deactivate
                  </button>
                  <button onClick={close} className="btn-primary flex-1 text-sm">
                    Close
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-xl font-bold">Redeem your license</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Enter your AppSumo or Lifetime license code to unlock full dashboard access.
                </p>
                <input
                  autoFocus
                  value={val}
                  onChange={(e) => setVal(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && submit()}
                  placeholder="AS-LEAD-XXXXX-XXXXX"
                  aria-label="License code"
                  className="mt-4 w-full rounded-lg border bg-secondary px-3 py-2.5 font-mono text-sm outline-none focus:border-primary"
                />
                {err && <p className="mt-2 text-xs text-destructive">{err}</p>}
                <div className="mt-5 flex gap-2">
                  <button onClick={close} className="btn-ghost flex-1 text-sm">
                    Cancel
                  </button>
                  <button onClick={submit} className="btn-primary flex-1 text-sm">
                    Activate
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
