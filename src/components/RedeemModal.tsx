import { useState } from "react";
import { redeemCode, deactivate, useLicense } from "@/lib/license";

export function RedeemButton() {
  const { active, code } = useLicense();
  const [open, setOpen] = useState(false);
  const [val, setVal] = useState("");
  const [err, setErr] = useState("");
  const submit = () => {
    if (redeemCode(val)) { setOpen(false); setVal(""); setErr(""); }
    else setErr("Invalid code. Use a FAST-, DOPA- or DEAD- code, or at least 8 characters.");
  };
  return (
    <>
      {active ? (
        <button onClick={() => setOpen(true)} className="rounded-full border border-gold/60 bg-gold/15 px-3 py-1 text-xs font-bold text-gold">
          ★ PRO / AGENCY UNLOCKED
        </button>
      ) : (
        <button onClick={() => setOpen(true)} className="btn-ghost !px-3 !py-1.5 text-sm">Redeem Code</button>
      )}
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-background/80 p-4 backdrop-blur" onClick={() => setOpen(false)}>
          <div className="panel w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold">{active ? "License active" : "Redeem your license"}</h2>
            {active ? (
              <>
                <p className="mt-2 text-sm text-muted-foreground">Code <span className="font-mono text-primary">{code}</span> is activated on this device.</p>
                <div className="mt-5 flex gap-2">
                  <button onClick={() => { deactivate(); setOpen(false); }} className="btn-ghost flex-1 text-sm">Deactivate</button>
                  <button onClick={() => setOpen(false)} className="btn-primary flex-1 text-sm">Close</button>
                </div>
              </>
            ) : (
              <>
                <p className="mt-2 text-sm text-muted-foreground">Enter your AppSumo or Lifetime license code.</p>
                <input autoFocus value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()}
                  placeholder="DEAD-XXXX-XXXX" aria-label="License code"
                  className="mt-4 w-full rounded-lg border bg-secondary px-3 py-2.5 font-mono text-sm outline-none focus:border-primary" />
                {err && <p className="mt-2 text-xs text-destructive">{err}</p>}
                <div className="mt-5 flex gap-2">
                  <button onClick={() => setOpen(false)} className="btn-ghost flex-1 text-sm">Cancel</button>
                  <button onClick={submit} className="btn-primary flex-1 text-sm">Activate</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
