import Papa from "papaparse";

export type Lead = { name: string; phone: string; industry: string; lastVisit: string };

export const DEFAULT_TEMPLATE = "Hey {name}, still need help? Let's get you booked.";
export const SMS_TEMPLATES = [DEFAULT_TEMPLATE, "Hi {name}, still interested? We have openings this week.", "Hey {name}, ready to reconnect? Let's talk this week."];

/** Spreadsheet CSV parsing with delimiter detection and quoted fields. */
export function parseCsvRows(text: string): string[][] {
  const result = Papa.parse<string[]>(text.replace(/^\uFEFF/, ""), { skipEmptyLines: "greedy" });
  if (result.errors.some((e) => e.code === "MissingQuotes" || e.code === "InvalidQuotes")) {
    throw new Error("The CSV contains an unfinished quoted field. Save it as CSV again and retry.");
  }
  return result.data;
}

export function parseLeads(text: string): Lead[] {
  const rows = parseCsvRows(text.replace(/^\uFEFF/, ""));
  if (rows.length < 2) return [];
  const head = (rows[0] ?? []).map((h) => h.trim().toLowerCase());
  const find = (...keys: string[]) => head.findIndex((h) => keys.some((k) => h.includes(k)));
  const first = find("first");
  const n = first >= 0 ? first : find("name");
  const p = find("phone", "mobile", "cell", "tel");
  if (n < 0 || p < 0) throw new Error("Your CSV needs Name (or First Name) and Phone (or Mobile) column headers.");
  const last = head.findIndex((h) => /last\s*name|surname/.test(h));
  const ind = find("service", "industr", "category", "job");
  const lv = head.findIndex((h) => h !== "last name" && h !== "lastname" && /visit|date|last.?service|last.?contact/.test(h));
  return rows.slice(1).map((c) => ({
    name: [c[n] ?? "", first >= 0 && last >= 0 ? c[last] ?? "" : ""].filter(Boolean).join(" ").trim(),
    phone: (c[p] ?? "").trim(),
    industry: (c[ind] ?? "").trim() || "service",
    lastVisit: (c[lv] ?? "").trim(),
  })).filter((l) => l.name || l.phone);
}

export function firstName(name: string) {
  return name.trim().split(/\s+/)[0]?.replace(/[,;]+$/, "") || "there";
}

export function renderSms(template: string, l: Lead) {
  return template
    .replace(/\{name\}/gi, firstName(l.name))
    .replace(/\{fullname\}/gi, l.name || "there")
    .replace(/\{industry\}/gi, l.industry.toLowerCase())
    .replace(/\{lastvisit\}/gi, l.lastVisit || "a while back");
}

const esc = (v: string) => (/[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

export function toCampaignCsv(leads: Lead[], template: string) {
  const lines = [["Name", "First Name", "Phone", "Industry", "Last Visit", "SMS Message"].join(",")];
  for (const l of leads) lines.push([l.name, firstName(l.name), l.phone, l.industry, l.lastVisit, renderSms(template, l)].map(esc).join(","));
  return lines.join("\n");
}

export function smsHref(phone: string, body: string) {
  const normalized = phone.replace(/[^\d]/g, "");
  if (!normalized) return "";
  return `sms:${phone.trim().startsWith("+") ? "+" : ""}${normalized}?body=${encodeURIComponent(body)}`;
}

export function sampleCsv(): string {
  const firsts = ["Mike","Sarah","Jennifer","Ashley","David","Chris","Laura","James","Emily","Robert"];
  const lasts = ["Thompson","Collins","Park","Rivera","Nguyen"];
  const inds = ["HVAC","Roofing","Cosmetic Dentistry","Med Spa","Plumbing"];
  const rows = ["Name,Phone,Service,Last Visit"];
  for (let i = 0; i < 50; i++) {
    const m = String((i % 12) + 1).padStart(2, "0");
    rows.push(`${firsts[i % 10]} ${lasts[Math.floor(i / 10)]},(512) 555-${String(1000 + i * 37).slice(-4)},${inds[i % 5]},2024-${m}-${String((i % 27) + 1).padStart(2, "0")}`);
  }
  return rows.join("\n");
}

export function downloadText(text: string, filename: string, type = "text/csv;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
