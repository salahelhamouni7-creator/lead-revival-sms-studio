import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Shell, CHECKOUT_URL } from "@/components/Shell";
import { useLicense } from "@/lib/license";
import {
  DEFAULT_TEMPLATE, downloadText, parseLeads, renderSms, sampleCsv, smsHref, toCampaignCsv, type Lead,
} from "@/lib/campaign";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Reactivation Dashboard — DeadLead AI" },
      { name: "description", content: "Upload leads, generate personalized 9-word SMS hooks, export campaigns and text leads in one tap." },
      { property: "og:title", content: "DeadLead AI Reactivation Dashboard" },
      { property: "og:description", content: "Parse your CSV, personalize SMS for every lead and export for Twilio or HighLevel." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const BRAND_KEY = "deadlead_brand";
type Brand = { on: boolean; name: string; color: string };

function Dashboard() {
  const { active, isAppSumo } = useLicense();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [file, setFile] = useState<string | null>(null);
  const [template, setTemplate] = useState(DEFAULT_TEMPLATE);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState("");
  const [brand, setBrand] = useState<Brand>({ on: false, name: "", color: "#34d399" });
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try { const b = JSON.parse(localStorage.getItem(BRAND_KEY) ?? "null"); if (b) setBrand(b); } catch { /* ignore */ }
  }, []);
  const saveBrand = (b: Brand) => { setBrand(b); localStorage.setItem(BRAND_KEY, JSON.stringify(b)); };

  const load = (text: string, name: string) => {
    const parsed = parseLeads(text);
    if (!parsed.length) { setError("No rows found. Make sure the CSV has a header row with Name and Phone columns."); return; }
    setError(""); setLeads(parsed); setFile(name);
  };
  const handle = async (f?: File) => {
    if (!f) return;
    if (!f.name.toLowerCase().endsWith(".csv")) { setError("Please upload a .csv file (in Excel: File → Save As → CSV)."); return; }
    load(await f.text(), f.name);
  };

  const rows = useMemo(() => leads.map((l) => ({ ...l, sms: renderSms(template, l) })), [leads, template]);
  const words = renderSms(template, { name: "Mike", phone: "", industry: "HVAC", lastVisit: "" }).split(/\s+/).filter(Boolean).length;
  const branded = brand.on && brand.name.trim();
  const title = branded ? `${brand.name} — Reactivation Dashboard` : "Reactivation Dashboard";
  const style = brand.on ? ({ "--primary": brand.color, "--ring": brand.color } as CSSProperties) : undefined;
  const industries = useMemo(() => {
    const m = new Map<string, number>();
    leads.forEach((l) => m.set(l.industry, (m.get(l.industry) ?? 0) + 1));
    return [...m.entries()];
  }, [leads]);
  const est = Math.round(leads.length * 0.04);

  return (
    <Shell>
      <div style={style}>
        <section className="mx-auto max-w-6xl px-4 py-10 print:hidden">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
              <p className="text-muted-foreground">
                {active
                  ? isAppSumo
                    ? "AppSumo Lifetime Access unlocked — every dashboard tool is available."
                    : "Lifetime license active — every dashboard tool is available."
                  : "Free mode — redeem a code in the top bar to unlock Lifetime Access."}
              </p>
            </div>
            {!active && <a href={CHECKOUT_URL} className="btn-primary">Get Lifetime License — $49</a>}
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="panel p-5 sm:p-6 lg:col-span-2">
              <h2 className="text-lg font-semibold">1. Upload your dead leads</h2>
              <div
                onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                onDragLeave={() => setDrag(false)}
                onDrop={(e) => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files[0]); }}
                onClick={() => ref.current?.click()}
                className={`mt-4 cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition ${drag ? "border-primary bg-primary/10" : "hover:border-primary/50"}`}>
                <div className="text-3xl">📄</div>
                <p className="mt-2 font-semibold">{file ?? "Drop your CSV file here"}</p>
                <p className="text-xs text-muted-foreground">Columns: Name, Phone, Service/Industry, Last Visit</p>
                <input ref={ref} type="file" accept=".csv" hidden onChange={(e) => { handle(e.target.files?.[0]); e.target.value = ""; }} />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => load(sampleCsv(), "sample-50-leads.csv")} className="btn-ghost !py-2 text-sm">Load Sample 50 Leads CSV</button>
                <button onClick={() => downloadText(sampleCsv(), "deadlead-sample.csv")} className="btn-ghost !py-2 text-sm">Download sample file</button>
              </div>
              {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
            </div>

            <div className="panel p-5 sm:p-6">
              <h2 className="text-lg font-semibold">2. SMS template</h2>
              <textarea value={template} onChange={(e) => setTemplate(e.target.value)} rows={4} aria-label="SMS template"
                className="mt-4 w-full rounded-lg border bg-secondary px-3 py-2 text-sm outline-none focus:border-primary" />
              <p className={`mt-1 font-mono text-[11px] ${words <= 10 ? "text-primary" : "text-gold"}`}>~{words} words {words <= 10 ? "· perfect length" : "· aim for 9"}</p>
              <p className="mt-2 text-xs text-muted-foreground">Placeholders: {"{name}"} {"{fullname}"} {"{industry}"} {"{lastvisit}"}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {[DEFAULT_TEMPLATE, "Hi {name}, are you still thinking about {industry}?", "Hey {name}, want to get your {industry} booked this week?"].map((t) => (
                  <button key={t} onClick={() => setTemplate(t)} className="rounded-full border px-2.5 py-1 text-[11px] hover:border-primary">{t.slice(0, 30)}…</button>
                ))}
              </div>
            </div>
          </div>

          <div className="panel mt-6 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">3. Campaign · {rows.length} leads</h2>
              <div className="flex flex-wrap gap-2">
                <button disabled={!rows.length} onClick={() => downloadText(toCampaignCsv(leads, template), "reactivation-campaign.csv")}
                  className="btn-primary !py-2 text-sm disabled:opacity-40">Export Reactivation Campaign (.CSV)</button>
              </div>
            </div>
            {rows.length === 0 ? (
              <p className="mt-6 text-center text-sm text-muted-foreground">Upload a CSV or load the sample to generate messages.</p>
            ) : (
              <div className="mt-4 max-h-[560px] overflow-auto">
                <table className="w-full min-w-[720px] text-sm">
                  <thead className="sticky top-0 bg-card text-left text-xs uppercase tracking-wider text-muted-foreground">
                    <tr><th className="py-2">Name</th><th>Phone</th><th>Industry</th><th>Last Visit</th><th>SMS</th><th></th></tr>
                  </thead>
                  <tbody>
                    {rows.map((r, k) => (
                      <tr key={k} className="border-t align-top">
                        <td className="py-2.5 pr-2 font-medium">{r.name || "—"}</td>
                        <td className="pr-2 font-mono text-xs text-muted-foreground">{r.phone || "—"}</td>
                        <td className="pr-2">{r.industry}</td>
                        <td className="pr-2 text-xs text-muted-foreground">{r.lastVisit || "—"}</td>
                        <td className="pr-2"><div className="rounded-lg bg-bubble px-2.5 py-1.5">{r.sms}</div></td>
                        <td className="py-2">
                          {r.phone ? <a href={smsHref(r.phone, r.sms)} className="btn-primary whitespace-nowrap !px-3 !py-1.5 text-xs">Send SMS</a> : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="panel mt-6 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">4. White-Label Branding</h2>
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <input type="checkbox" checked={brand.on} onChange={(e) => saveBrand({ ...brand, on: e.target.checked })} className="h-4 w-4 accent-primary" />
                Enable agency mode
              </label>
            </div>
            {brand.on && (
              <div className="mt-4 flex flex-wrap items-end gap-4">
                <label className="text-sm">Agency name
                  <input value={brand.name} onChange={(e) => saveBrand({ ...brand, name: e.target.value })} placeholder="Acme Growth Agency"
                    className="mt-1 block rounded-lg border bg-secondary px-3 py-2 text-sm outline-none focus:border-primary" />
                </label>
                <label className="text-sm">Primary color
                  <input type="color" value={brand.color} onChange={(e) => saveBrand({ ...brand, color: e.target.value })}
                    className="mt-1 block h-10 w-16 cursor-pointer rounded-lg border bg-secondary" />
                </label>
                <button onClick={() => window.print()} disabled={!rows.length} className="btn-primary !py-2 text-sm disabled:opacity-40">
                  Print / Save Client ROI Report (PDF)
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Printable client ROI report */}
        <section className="hidden p-8 text-sm print:block">
          <h1 className="text-2xl font-bold" style={{ color: brand.color }}>{branded ? brand.name : "DeadLead AI"}</h1>
          <p className="mt-1">Client Reactivation ROI Report · {new Date().toLocaleDateString()}</p>
          <div className="mt-6 grid grid-cols-3 gap-4">
            <div className="border p-3"><div className="text-xs">Leads in campaign</div><div className="text-xl font-bold">{leads.length}</div></div>
            <div className="border p-3"><div className="text-xs">Expected bookings (~4%)</div><div className="text-xl font-bold">{est}</div></div>
            <div className="border p-3"><div className="text-xs">Industries</div><div className="text-xl font-bold">{industries.length}</div></div>
          </div>
          <h2 className="mt-6 font-bold">Leads by industry</h2>
          <ul className="mt-2">{industries.map(([k, v]) => <li key={k}>{k}: {v}</li>)}</ul>
          <h2 className="mt-6 font-bold">Message template</h2>
          <p className="mt-1 italic">{template}</p>
        </section>
      </div>
    </Shell>
  );
}
