import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Shell, CHECKOUT_URL } from "@/components/Shell";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Reactivation Dashboard — DeadLead AI" },
      { name: "description", content: "Upload leads, generate 9-word SMS hooks, and watch conversations turn into bookings." },
      { property: "og:title", content: "DeadLead AI Reactivation Dashboard" },
      { property: "og:description", content: "Drag-and-drop your CSV and preview AI SMS reactivation." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

type Lead = { name: string; phone: string; industry: string; status: string };
const MOCK: Lead[] = [
  { name: "Mike Thompson", phone: "(512) 555-0182", industry: "HVAC", status: "Booked" },
  { name: "Sarah Collins", phone: "(305) 555-0144", industry: "Roofing", status: "Replied" },
  { name: "Jennifer Park", phone: "(213) 555-0199", industry: "Cosmetic Dentistry", status: "Queued" },
  { name: "Ashley Rivera", phone: "(646) 555-0127", industry: "Med Spa", status: "Sent" },
  { name: "David Nguyen", phone: "(702) 555-0163", industry: "HVAC", status: "Queued" },
];
const STATUS: Record<string, string> = {
  Booked: "bg-primary/15 text-primary", Replied: "bg-accent text-accent-foreground",
  Sent: "bg-secondary text-foreground", Queued: "bg-muted text-muted-foreground",
};

function parseCsv(text: string): Lead[] {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const head = (lines[0] ?? "").toLowerCase().split(",").map((s) => s.trim());
  const idx = (k: string) => head.findIndex((h) => h.includes(k));
  const [n, p, i] = [idx("name"), idx("phone"), idx("industr")];
  return lines.slice(1, 51).map((l) => {
    const c = l.split(",").map((s) => s.trim().replace(/^"|"$/g, ""));
    return { name: c[n] ?? c[0] ?? "—", phone: c[p] ?? c[1] ?? "—", industry: c[i] ?? "General", status: "Queued" };
  });
}

function Uploader({ leads, setLeads }: { leads: Lead[]; setLeads: (l: Lead[]) => void }) {
  const [drag, setDrag] = useState(false);
  const [file, setFile] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement>(null);
  const handle = async (f?: File) => {
    if (!f) return;
    setFile(f.name);
    if (f.name.toLowerCase().endsWith(".csv")) {
      const parsed = parseCsv(await f.text());
      setLeads(parsed.length ? parsed : MOCK);
    } else setLeads(MOCK);
  };
  return (
    <div className="panel p-5 sm:p-6">
      <h2 className="text-lg font-semibold">1. Upload your dead leads</h2>
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files[0]); }}
        onClick={() => ref.current?.click()}
        className={`mt-4 cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition ${drag ? "border-primary bg-primary/10" : "hover:border-primary/50"}`}>
        <div className="text-3xl">📄</div>
        <p className="mt-2 font-semibold">{file ?? "Drop CSV or Excel file here"}</p>
        <p className="text-xs text-muted-foreground">or click to browse · .csv, .xlsx, .xls</p>
        <input ref={ref} type="file" accept=".csv,.xlsx,.xls" hidden onChange={(e) => handle(e.target.files?.[0])} />
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[480px] text-sm">
          <thead className="text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr><th className="py-2">Name</th><th>Phone</th><th>Industry</th><th>Status</th></tr>
          </thead>
          <tbody>
            {leads.map((l, k) => (
              <tr key={k} className="border-t">
                <td className="py-2.5 font-medium">{l.name}</td>
                <td className="font-mono text-xs text-muted-foreground">{l.phone}</td>
                <td>{l.industry}</td>
                <td><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS[l.status] ?? STATUS["Queued"]}`}>{l.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{leads.length} leads loaded</p>
    </div>
  );
}

const HOOKS: Record<string, string[]> = {
  HVAC: ["still need that AC tune-up before summer hits?", "are you still having trouble with your furnace?"],
  Roofing: ["are you still thinking about that roof replacement?", "did you ever get that roof leak fixed?"],
  "Cosmetic Dentistry": ["still interested in getting that smile makeover done?", "are you still thinking about Invisalign this year?"],
  "Med Spa": ["still want to book your Botox touch-up?", "are you still interested in that laser facial?"],
};

function HookGen({ onUse }: { onUse: (s: string) => void }) {
  const [ind, setInd] = useState("HVAC");
  const [name, setName] = useState("Mike");
  const [i, setI] = useState(0);
  const msg = `Hey ${name || "there"}, ${(HOOKS[ind] ?? [""])[i % (HOOKS[ind]?.length ?? 1)]}`;
  const words = msg.split(/\s+/).length;
  return (
    <div className="panel p-5 sm:p-6">
      <h2 className="text-lg font-semibold">2. AI 9-Word SMS Hook</h2>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="First name"
          className="rounded-lg border bg-secondary px-3 py-2 text-sm outline-none focus:border-primary" />
        <select value={ind} onChange={(e) => { setInd(e.target.value); setI(0); }}
          className="rounded-lg border bg-secondary px-3 py-2 text-sm outline-none focus:border-primary">
          {Object.keys(HOOKS).map((k) => <option key={k}>{k}</option>)}
        </select>
      </div>
      <div className="mt-4 rounded-xl bg-bubble p-4">
        <p className="text-sm">{msg}</p>
        <p className="mt-2 font-mono text-[11px] text-primary">{words} words · personal · no links</p>
      </div>
      <div className="mt-4 flex gap-2">
        <button onClick={() => setI(i + 1)} className="btn-ghost flex-1 !py-2 text-sm">↻ Regenerate</button>
        <button onClick={() => onUse(msg)} className="btn-primary flex-1 !py-2 text-sm">Send Test</button>
      </div>
    </div>
  );
}

type Msg = { from: "ai" | "lead" | "sys"; text: string };
function Thread({ hook, run }: { hook: string; run: number }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  useEffect(() => {
    const script: Msg[] = [
      { from: "ai", text: hook },
      { from: "lead", text: "Oh wow, yes actually! Been meaning to call you guys." },
      { from: "ai", text: "Great! I have Tuesday 10am or Thursday 2pm open. Which works?" },
      { from: "lead", text: "Thursday 2pm is perfect" },
      { from: "ai", text: "Done ✅ You're booked for Thursday at 2:00 PM. See you then!" },
      { from: "sys", text: "📅 Calendar booking confirmed · Thu 2:00 PM · added to Google Calendar" },
    ];
    setMsgs([]);
    const ts = script.map((m, k) => setTimeout(() => setMsgs((p) => [...p, m]), 900 * k + 300));
    return () => ts.forEach(clearTimeout);
  }, [hook, run]);
  return (
    <div className="panel flex flex-col p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">3. Live Conversation</h2>
        <span className="flex items-center gap-2 font-mono text-xs text-primary"><span className="h-2 w-2 animate-pulse rounded-full bg-primary" />LIVE</span>
      </div>
      <div className="mt-4 flex min-h-[360px] flex-col gap-2.5 rounded-xl border bg-background/60 p-4">
        {msgs.map((m, k) => m.from === "sys" ? (
          <div key={k} className="animate-in fade-in zoom-in-95 mt-2 rounded-lg border border-primary/40 bg-primary/10 p-3 text-center text-xs font-semibold text-primary glow">{m.text}</div>
        ) : (
          <div key={k} className={`animate-in fade-in slide-in-from-bottom-2 max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${m.from === "ai" ? "self-end rounded-br-sm bg-primary text-primary-foreground" : "self-start rounded-bl-sm bg-bubble"}`}>{m.text}</div>
        ))}
      </div>
    </div>
  );
}

function Dashboard() {
  const [leads, setLeads] = useState<Lead[]>(MOCK);
  const [hook, setHook] = useState("Hey Mike, still need that AC tune-up before summer hits?");
  const [run, setRun] = useState(0);
  return (
    <Shell>
      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold sm:text-4xl">Reactivation Dashboard</h1>
            <p className="text-muted-foreground">Demo mode — upload a file to preview your campaign.</p>
          </div>
          <a href={CHECKOUT_URL} className="btn-primary">Unlock Live Sending — $49</a>
        </div>
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-3"><Uploader leads={leads} setLeads={setLeads} /></div>
          <div className="lg:col-span-2"><HookGen onUse={(s) => { setHook(s); setRun((r) => r + 1); }} /></div>
          <div className="lg:col-span-5"><Thread hook={hook} run={run} /></div>
        </div>
      </section>
    </Shell>
  );
}
