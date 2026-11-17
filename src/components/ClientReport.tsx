import { AgencyLogo } from "@/components/AgencyLogo";
import type { Brand } from "@/lib/branding";
import type { Lead } from "@/lib/campaign";

export function ClientReport({ brand, leads, file, date, bookingRate, averageValue }: { brand: Brand; leads: Lead[]; file: string | null; date: string; bookingRate: number; averageValue: number }) {
  const industries = new Map<string, number>();
  leads.forEach((lead) => industries.set(lead.industry, (industries.get(lead.industry) ?? 0) + 1));
  const bookings = Math.round(leads.length * bookingRate / 100);
  const money = (value: number) => value.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  return <article className="client-report mx-auto max-w-4xl p-6 sm:p-10" aria-label="Client ROI Report">
    <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-6">
      <div><h2 className="break-words text-2xl font-bold text-primary">{brand.on && brand.name.trim() ? brand.name : "DeadLead AI"}</h2><p className="mt-2 text-lg font-semibold">Client Reactivation ROI Report</p></div>
      {brand.on && <AgencyLogo src={brand.logo} name={brand.name} />}
    </header>
    <p className="mt-4 break-words text-sm">{file} · {date}</p>
    <dl className="mt-8 grid gap-6 sm:grid-cols-3">
      {[["Leads in campaign", leads.length], ["Projected bookings", bookings], ["Projected found cash", money(bookings * averageValue)]].map(([label, value]) => <div key={label}><dt className="text-sm">{label}</dt><dd className="mt-2 text-2xl font-bold">{value}</dd></div>)}
    </dl>
    <h3 className="mt-8 border-b pb-2 font-semibold">Client database breakdown</h3>
    <table className="mt-3 w-full text-left text-sm"><thead><tr><th className="py-2">Service / industry</th><th className="text-right">Leads</th></tr></thead><tbody>{[...industries].map(([industry, count]) => <tr key={industry} className="border-t"><td className="py-2">{industry}</td><td className="text-right">{count}</td></tr>)}</tbody></table>
    <p className="mt-8 text-sm">Projection assumptions: {bookingRate}% booking rate and {money(averageValue)} average transaction value. These are estimates, not confirmed bookings or guaranteed revenue.</p>
  </article>;
}