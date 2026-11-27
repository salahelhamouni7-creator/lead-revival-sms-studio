import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Shell, CHECKOUT_URL, AGENCY_CHECKOUT_URL } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ClientReport } from "@/components/ClientReport";
import { AgencyLogo } from "@/components/AgencyLogo";
import { BRAND_KEY, DEFAULT_BRAND, restoreBrand, validLogo, type Brand } from "@/lib/branding";
import { Download, Upload, RefreshCw, MessageSquare, Printer, Eye, X, ImagePlus } from "lucide-react";
import { useLicense } from "@/lib/license";
import {
  DEFAULT_TEMPLATE, SMS_TEMPLATES, downloadText, parseLeads, renderSms, sampleCsv, smsHref, toCampaignCsv, type Lead,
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

function Dashboard() {
  const { active, isAppSumo } = useLicense();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [file, setFile] = useState<string | null>(null);
  const [template, setTemplate] = useState(DEFAULT_TEMPLATE);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState("");
  const [brand, setBrand] = useState<Brand>(DEFAULT_BRAND);
  const [brandError, setBrandError] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [report, setReport] = useState(false);
  const [reportDate, setReportDate] = useState("");
  const [bookingRate, setBookingRate] = useState(4);
  const [averageValue, setAverageValue] = useState(1500);
  const [loading, setLoading] = useState(false);
  const logoRef = useRef<HTMLInputElement>(null);
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try { const b = restoreBrand(JSON.parse(localStorage.getItem(BRAND_KEY) ?? "null")); setBrand(b); setLogoUrl(b.logo.startsWith("https:") ? b.logo : ""); } catch { /* keep defaults */ }
    setReportDate(new Date().toLocaleDateString());
  }, []);
  const saveBrand = (b: Brand) => {
    setBrand(b);
    try { localStorage.setItem(BRAND_KEY, JSON.stringify(b)); setBrandError(""); }
    catch { setBrandError("Branding applied, but this browser could not save it. Try a smaller logo or allow browser storage."); }
  };
  const uploadLogo = async (f?: File) => {
    if (!f) return;
    if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(f.type) || f.size > 1024 * 1024) { setBrandError("Choose a PNG, JPG, WebP or GIF logo under 1 MB."); return; }
    const reader = new FileReader();
    reader.onload = () => { if (typeof reader.result === "string") { saveBrand({ ...brand, logo: reader.result }); setLogoUrl(""); } };
    reader.onerror = () => setBrandError("This logo could not be read. Please choose it again.");
    reader.readAsDataURL(f);
  };

  const load = (text: string, name: string) => {
    try {
    const parsed = parseLeads(text);
    if (!parsed.length) { setError("No rows found. Make sure the CSV has a header row with Name and Phone columns."); return; }
    setError(""); setLeads(parsed); setFile(name);
    } catch (e) { setError(e instanceof Error ? e.message : "The CSV could not be read."); }
  };
  const handle = async (f?: File) => {
    if (!f) return;
    if (!f.name.toLowerCase().endsWith(".csv")) { setError("Please upload a .csv file (in Excel: File → Save As → CSV)."); return; }
    setLoading(true);
    try { load(await f.text(), f.name); } catch { setError("The file could not be read. Please choose it again."); }
    finally { setLoading(false); }
  };

  const rows = useMemo(() => leads.map((l) => ({ ...l, sms: renderSms(template, l) })), [leads, template]);
  const words = renderSms(template, leads[0] ?? { name: "", phone: "", industry: "service", lastVisit: "" }).split(/\s+/).filter(Boolean).length;
  const branded = brand.on && brand.name.trim();
  const title = branded ? `${brand.name} — Reactivation Dashboard` : "Reactivation Dashboard";
  const canExport = rows.length > 0 && template.trim().length > 0 && !/\{[^}]+\}/.test(renderSms(template, leads[0] ?? { name: "", phone: "", industry: "service", lastVisit: "" }));

  return (
    <Shell brand={brand} featuredBadge>
      <div>
        <section className="mx-auto max-w-6xl px-4 py-10 print:hidden">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-4">{brand.on && <AgencyLogo src={brand.logo} name={brand.name} />}<h1 className="min-w-0 break-words text-3xl font-bold sm:text-4xl">{title}</h1></div>
              <p className="text-muted-foreground">
                {active
                  ? isAppSumo
                    ? "AppSumo Lifetime Access unlocked — every dashboard tool is available."
                    : "Lifetime license active — every dashboard tool is available."
                  : "Free mode — redeem a code in the top bar to unlock Lifetime Access."}
              </p>
            </div>
            {!active && <Button asChild><a href={CHECKOUT_URL}>Get Lifetime License — $49</a></Button>}
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="min-w-0 border-b py-5 lg:col-span-2">
              <h2 className="text-lg font-semibold">1. Upload your dead leads</h2>
              <div
                onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                onDragLeave={() => setDrag(false)}
                onDrop={(e) => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files[0]); }}
                onClick={() => ref.current?.click()}
                role="button" tabIndex={0} aria-label="Upload leads CSV" onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ref.current?.click(); } }}
                className={`mt-4 cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition ${drag ? "border-primary bg-primary/10" : "hover:border-primary/50"}`}>
                <Upload className="mx-auto h-8 w-8 text-primary" />
                <p className="mt-2 break-words font-semibold">{loading ? "Reading CSV…" : file ?? "Choose CSV file"}</p>
                <p className="text-xs text-muted-foreground">Columns: Name, Phone, Service/Industry, Last Visit</p>
                <input ref={ref} type="file" accept=".csv" hidden onChange={(e) => { handle(e.target.files?.[0]); e.target.value = ""; }} />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => downloadText(sampleCsv(), "deadlead-sample.csv")}><Download />Download sample CSV</Button>
              </div>
              {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
            </div>

            <div className="min-w-0 border-b py-5">
              <h2 className="text-lg font-semibold">2. SMS template</h2>
              <textarea value={template} onChange={(e) => setTemplate(e.target.value)} rows={4} aria-label="SMS template"
                className="mt-4 w-full rounded-lg border bg-secondary px-3 py-2 text-sm outline-none focus:border-primary" />
              <p className={`mt-1 font-mono text-xs ${words === 9 ? "text-primary" : "text-gold"}`}>{words} words · {words === 9 ? "9-word SMS" : "Custom length"}</p>
              {!canExport && rows.length > 0 && <p className="mt-2 text-sm text-destructive">Enter a message with no unknown merge fields before exporting or texting.</p>}
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Button variant="outline" onClick={() => setTemplate(SMS_TEMPLATES[(SMS_TEMPLATES.indexOf(template) + 1) % SMS_TEMPLATES.length] ?? DEFAULT_TEMPLATE)}><RefreshCw />Generate 9-word SMS</Button>
              </div>
            </div>
          </div>

          <div className="mt-6 border-b py-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">3. Campaign · {rows.length} leads</h2>
              <div className="flex flex-wrap gap-2">
                <Button disabled={!canExport} onClick={() => downloadText(toCampaignCsv(leads, template), "reactivation-campaign.csv")} className="h-auto min-h-10 whitespace-normal"><Download />Export Reactivation Campaign (.CSV)</Button>
              </div>
            </div>
            {rows.length === 0 ? (
              <p className="mt-6 text-sm text-muted-foreground">No leads uploaded yet.</p>
            ) : (
              <div className="mt-4 max-h-[560px] overflow-auto">
                <div className="divide-y md:hidden">{rows.map((r, k) => <article key={k} className="space-y-3 py-4"><h3 className="font-semibold">{r.name || r.phone}</h3><p className="break-words text-sm text-muted-foreground">{r.phone || "No phone number"} · {r.industry}{r.lastVisit ? ` · ${r.lastVisit}` : ""}</p><p className="break-words rounded-md bg-bubble p-3 text-sm">{r.sms}</p>{canExport && smsHref(r.phone, r.sms) ? <Button asChild><a href={smsHref(r.phone, r.sms)}><MessageSquare />Send SMS</a></Button> : <p className="text-sm text-muted-foreground">{!smsHref(r.phone, r.sms) ? "Phone number needed" : "Message needed"}</p>}</article>)}</div>
                <table className="hidden w-full min-w-[720px] text-sm md:table">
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
                          {canExport && smsHref(r.phone, r.sms) ? <Button asChild size="sm"><a href={smsHref(r.phone, r.sms)}><MessageSquare />Send SMS</a></Button> : <span className="text-xs text-muted-foreground">{!smsHref(r.phone, r.sms) ? "Phone needed" : "Message needed"}</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="mt-6 py-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">4. White-Label Settings</h2>
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <Switch checked={brand.on} onCheckedChange={(on) => saveBrand({ ...brand, on })} aria-label="Enable agency mode" />
                Enable agency mode
              </label>
            </div>
            {brand.on && (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="text-sm">Agency name
                  <input value={brand.name} maxLength={100} onChange={(e) => saveBrand({ ...brand, name: e.target.value })}
                    className="mt-1 block w-full rounded-lg border bg-secondary px-3 py-2 text-sm outline-none focus:border-primary" />
                </label>
                <label className="text-sm">Primary color
                  <input type="color" value={brand.color} onChange={(e) => saveBrand({ ...brand, color: e.target.value })}
                    className="mt-1 block h-10 w-16 cursor-pointer rounded-lg border bg-secondary" />
                </label>
                <label className="text-sm">Logo URL<input type="url" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} className="mt-1 block w-full rounded-lg border bg-secondary px-3 py-2" /></label>
                <div className="flex flex-wrap items-end gap-2"><Button variant="outline" onClick={() => { if (!validLogo(logoUrl.trim()) || logoUrl.startsWith("data:")) { setBrandError("Enter a secure https:// image URL."); return; } saveBrand({ ...brand, logo: logoUrl.trim() }); }}>Apply logo URL</Button><Button variant="outline" onClick={() => logoRef.current?.click()}><ImagePlus />Upload logo</Button>{brand.logo && <Button variant="ghost" onClick={() => { saveBrand({ ...brand, logo: "" }); setLogoUrl(""); }}>Remove logo</Button>}<input ref={logoRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden aria-label="Upload agency logo" onChange={(e) => { uploadLogo(e.target.files?.[0]); e.target.value = ""; }} /></div>
                <label className="text-sm">Projected booking rate (%)<input type="number" min="0" max="100" value={bookingRate} onChange={(e) => setBookingRate(Math.min(100, Math.max(0, Number(e.target.value) || 0)))} className="mt-1 block w-full rounded-lg border bg-secondary px-3 py-2" /></label>
                <label className="text-sm">Average transaction value ($)<input type="number" min="0" value={averageValue} onChange={(e) => setAverageValue(Math.max(0, Number(e.target.value) || 0))} className="mt-1 block w-full rounded-lg border bg-secondary px-3 py-2" /></label>
                <div className="flex flex-wrap gap-2 sm:col-span-2"><Button variant="outline" disabled={!rows.length} onClick={() => setReport(true)}><Eye />View Client ROI Report</Button><Button disabled={!rows.length} onClick={() => window.print()}><Printer />Print / Save PDF</Button></div>
              </div>
            )}
            {brandError && <p role="alert" className="mt-3 text-sm text-destructive">{brandError}</p>}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t pt-6"><div><h3 className="font-semibold">Agency White-Label ($997)</h3><p className="mt-1 text-sm text-muted-foreground">Rebrand the tool and resell SMS reactivation to local clients for $500–$1,000/mo.</p></div><Button asChild><a href={AGENCY_CHECKOUT_URL}>Claim Agency License ($997)</a></Button></div>
          </div>
        </section>

        {/* Printable client ROI report */}
        <section className={`${report ? "block" : "hidden"} report-region print:block`}>
          <div className="mx-auto flex max-w-4xl flex-wrap justify-between gap-2 px-6 py-4 print:hidden"><h2 className="font-semibold">Report preview</h2><div className="flex gap-2"><Button onClick={() => window.print()}><Printer />Print / Save PDF</Button><Button variant="outline" onClick={() => setReport(false)} aria-label="Close report"><X /></Button></div></div>
          <ClientReport brand={brand} leads={leads} file={file} date={reportDate} bookingRate={bookingRate} averageValue={averageValue} />
        </section>
      </div>
    </Shell>
  );
}
