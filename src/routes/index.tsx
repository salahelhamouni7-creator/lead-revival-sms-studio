import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shell, CHECKOUT_URL, AGENCY_CHECKOUT_URL } from "@/components/Shell";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DeadLead AI — Turn Dead Spreadsheets into $30K in 48 Hours" },
      { name: "description", content: "AI database reactivation: 9-word SMS campaigns that turn old customer lists into booked jobs and found cash in 48 hours." },
      { property: "og:title", content: "DeadLead AI — Found Cash in 48 Hours" },
      { property: "og:description", content: "Upload your old customer list. AI sends 9-word SMS hooks. Watch bookings roll in." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const INDUSTRIES = {
  HVAC: { avg: 850, hook: "Hi Mike, still need that AC tune-up before summer?" },
  Roofing: { avg: 9500, hook: "Hey Sarah, are you still thinking about that roof replacement?" },
  "Cosmetic Dentistry": { avg: 4200, hook: "Hi Jen, still interested in getting that smile makeover done?" },
  "Med Spa": { avg: 650, hook: "Hey Ashley, still want to book your Botox touch-up?" },
} as const;
type Ind = keyof typeof INDUSTRIES;
const fmt = (n: number) => "$" + Math.round(n).toLocaleString();

function Simulator() {
  const [ind, setInd] = useState<Ind>("HVAC");
  const [hour, setHour] = useState(0);
  useEffect(() => {
    setHour(0);
    const t = setInterval(() => setHour((h) => (h >= 48 ? 48 : h + 1)), 120);
    return () => clearInterval(t);
  }, [ind]);
  const p = hour / 48;
  const ease = 1 - Math.pow(1 - p, 2);
  const sent = Math.round(2000 * Math.min(1, p * 4));
  const replies = Math.round(sent * 0.22 * ease);
  const booked = Math.round(replies * 0.18 * ease);
  const cash = booked * INDUSTRIES[ind].avg;
  return (
    <div className="panel p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold">48-Hour Live Simulator</h3>
        <span className="flex items-center gap-2 font-mono text-xs text-primary">
          <span className="h-2 w-2 animate-pulse rounded-full bg-primary" /> HOUR {hour}/48
        </span>
      </div>
      <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {(Object.keys(INDUSTRIES) as Ind[]).map((k) => (
          <button key={k} onClick={() => setInd(k)}
            className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${ind === k ? "border-primary bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"}`}>
            {k}
          </button>
        ))}
      </div>
      <div className="mb-4 h-2 overflow-hidden rounded-full bg-secondary">
        <div className="h-full bg-primary transition-all" style={{ width: `${p * 100}%` }} />
      </div>
      <div className="grid grid-cols-3 gap-3 text-center">
        {[["SMS Sent", sent.toLocaleString()], ["Replies", replies], ["Booked", booked]].map(([l, v]) => (
          <div key={l} className="rounded-lg bg-secondary p-3">
            <div className="font-mono text-xl font-bold">{v}</div>
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{l}</div>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-lg border border-primary/30 bg-primary/5 p-4 text-center">
        <div className="text-xs uppercase tracking-wider text-muted-foreground">Found Cash</div>
        <div className="font-mono text-4xl font-bold text-primary text-glow">{fmt(cash)}</div>
      </div>
      <p className="mt-4 rounded-lg bg-bubble p-3 text-sm">💬 "{INDUSTRIES[ind].hook}"</p>
    </div>
  );
}

function Calculator() {
  const [size, setSize] = useState(2000);
  const [avg, setAvg] = useState(1500);
  const booked = Math.round(size * 0.04);
  const cash = booked * avg;
  return (
    <div className="panel p-6 sm:p-8">
      <h2 className="text-2xl font-bold sm:text-3xl">"Found Cash" ROI Calculator</h2>
      <p className="mt-1 text-sm text-muted-foreground">Based on a conservative 4% reactivation-to-booking rate.</p>
      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <div className="space-y-6">
          <label className="block">
            <div className="mb-2 flex justify-between text-sm"><span>List size</span><span className="font-mono text-primary">{size.toLocaleString()} leads</span></div>
            <input type="range" min={200} max={10000} step={100} value={size} onChange={(e) => setSize(+e.target.value)} className="w-full" />
          </label>
          <label className="block">
            <div className="mb-2 flex justify-between text-sm"><span>Avg. transaction value</span><span className="font-mono text-primary">{fmt(avg)}</span></div>
            <input type="range" min={200} max={10000} step={50} value={avg} onChange={(e) => setAvg(+e.target.value)} className="w-full" />
          </label>
        </div>
        <div className="flex flex-col justify-center rounded-xl border border-primary/30 bg-primary/5 p-6 text-center">
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Estimated found cash</div>
          <div className="font-mono text-4xl font-bold text-primary text-glow sm:text-5xl">{fmt(cash)}</div>
          <div className="mt-2 text-sm text-muted-foreground">{booked} booked jobs · {Math.round(cash / 49).toLocaleString()}× ROI on $49</div>
        </div>
      </div>
    </div>
  );
}

function Index() {
  return (
    <Shell featuredBadge>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 lg:grid-cols-2 lg:py-24">
        <div>
          <span className="inline-block rounded-full border border-primary/40 bg-primary/10 px-3 py-1 font-mono text-xs text-primary">AI DATABASE REACTIVATION</span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
            Turn Your Dead Customer Spreadsheet into <span className="text-primary text-glow">$30,000 Cash</span> in 48 Hours
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted-foreground">
            Upload your old CSV. Our AI sends 9-word conversational texts that wake up forgotten leads and book them straight onto your calendar.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={CHECKOUT_URL} className="btn-primary">Get Lifetime Access — $49</a>
            <Link to="/dashboard" className="btn-ghost">Try the Dashboard →</Link>
          </div>
          <div className="mt-6 text-sm text-muted-foreground">✓ No monthly fees · ✓ Works with any CSV/Excel · ✓ Setup in 5 minutes</div>
        </div>
        <Simulator />
      </section>
      <section className="mx-auto max-w-6xl px-4 pb-16"><Calculator /></section>
      <section className="mx-auto max-w-6xl border-y px-4 py-10 mb-16">
        <div className="flex flex-wrap items-center justify-between gap-6"><div className="max-w-2xl"><h2 className="text-2xl font-bold">Agency White-Label ($997)</h2><p className="mt-3 text-muted-foreground">Lifetime commercial reseller rights. Rebrand with your agency name, logo and colors, export branded Client ROI reports, and resell SMS reactivation to local clients for $500–$1,000/mo.</p></div><div className="flex flex-wrap gap-3"><Button asChild className="h-auto min-h-11 whitespace-normal"><a href={AGENCY_CHECKOUT_URL}>Claim Agency License ($997)</a></Button><Button asChild variant="outline"><Link to="/pricing">Compare plans</Link></Button></div></div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-20 sm:grid-cols-3">
        {[["01", "Upload", "Drop in any old customer CSV or Excel file."], ["02", "Hook", "AI writes a 9-word text that feels personal."], ["03", "Book", "Replies get handled and booked on your calendar."]].map(([n, t, d]) => (
          <div key={n} className="panel p-6">
            <div className="font-mono text-sm text-primary">{n}</div>
            <h3 className="mt-2 text-xl font-semibold">{t}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{d}</p>
          </div>
        ))}
      </section>
    </Shell>
  );
}
