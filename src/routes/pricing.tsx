import { createFileRoute } from "@tanstack/react-router";
import { Shell, CHECKOUT_URL, AGENCY_CHECKOUT_URL } from "@/components/Shell";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — DeadLead AI $49 Lifetime & $997 Agency White-Label Licenses" },
      { name: "description", content: "One payment of $49 for lifetime access, or $997 for the Agency White-Label License with unlimited client sub-accounts and full reseller rights." },
      { property: "og:title", content: "DeadLead AI — $49 Lifetime & $997 Agency Licenses" },
      { property: "og:description", content: "Unlimited reactivation campaigns for $49, or white-label the whole platform for your agency at $997." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Pricing,
});

const FEATURES = [
  "Unlimited CSV uploads",
  "Personalized 9-word SMS generator",
  "Industry templates: HVAC, Roofing, Dentistry, Med Spa",
  "One-tap SMS links and Twilio / HighLevel CSV export",
  "Found Cash ROI reporting dashboard",
  "All future updates included",
  "No monthly fees, ever",
];

const AGENCY_FEATURES = [
  "Unlimited client campaigns (Upload contractor databases)",
  "White-label branding (Agency name, uploaded logo or Logo URL, custom brand color)",
  "Export Client Found-Cash ROI PDF Reports",
  "Full Commercial Reseller Rights (Charge local clients $500–$1,000/mo)",
  "Priority VIP Zoom & WhatsApp Onboarding",
];

const FAQS = [
  {
    q: "Does DeadLead AI send SMS messages automatically from the cloud?",
    a: "DeadLead AI generates personalized 9-word reactivation messages, 1-tap mobile SMS links, and ready-to-import CSV files compatible with Twilio and GoHighLevel. You stay 100% in control, and any external SMS carrier fees are separate.",
  },
  {
    q: "Are there any monthly subscription fees?",
    a: "No. Both the $49 Lifetime Launch License and the $997 Agency White-Label plan are one-time payments with zero recurring monthly fees.",
  },
  {
    q: "What if I don't get replies from my old leads?",
    a: "You are covered by a 14-day no-questions-asked satisfaction guarantee. Test it on your spreadsheet risk-free.",
  },
];

function Pricing() {
  return (
    <Shell>
      <section className="mx-auto max-w-5xl px-4 py-16 text-center">
        <h1 className="text-4xl font-extrabold sm:text-5xl">One price. <span className="text-primary">Forever.</span></h1>
        <p className="mt-3 text-muted-foreground">Lifetime access for contractors and agencies. One payment, no subscription.</p>
        <div className="mt-10 space-y-8 text-left">
          <div className="grid gap-8 md:grid-cols-2">
          <div className="panel p-8">
            <div className="font-mono text-xs uppercase tracking-wider text-primary">Lifetime Launch License</div>
            <div className="mt-3 flex items-end gap-2">
              <span className="font-mono text-6xl font-bold">$49</span>
              <span className="mb-2 text-muted-foreground line-through">$497</span>
            </div>
            <ul className="mt-6 space-y-3">
              {FEATURES.map((f) => (
                <li key={f} className="flex gap-3 text-sm">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/15 text-xs text-primary">✓</span>{f}
                </li>
              ))}
            </ul>
            <a href={CHECKOUT_URL} className="btn-primary mt-8 w-full text-lg">Get Lifetime Access →</a>
            <p className="mt-3 text-center text-xs text-muted-foreground">Secure checkout via Lemon Squeezy</p>
          </div>
          <div className="panel glow relative p-8">
            <span className="block rounded-md bg-primary px-3 py-2 text-center text-xs font-semibold text-primary-foreground">For Marketing Agencies &amp; HighLevel Users</span>
            <h2 className="mt-4 text-xl font-bold text-primary">Agency White-Label ($997)</h2>
            <p className="mt-3 text-sm text-muted-foreground">Rebrand the tool as your agency and sell SMS reactivation to local clients for $500–$1,000/mo.</p>
            <div className="mt-3 flex flex-wrap items-end gap-2">
              <span className="font-mono text-6xl font-bold">$997</span>
              <span className="mb-2 text-muted-foreground">One-time Lifetime Deal</span>
            </div>
            <ul className="mt-6 space-y-3">
              {AGENCY_FEATURES.map((f) => (
                <li key={f} className="flex gap-3 text-sm">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/15 text-xs text-primary">✓</span>{f}
                </li>
              ))}
            </ul>
            <Button asChild className="mt-8 h-auto min-h-12 w-full whitespace-normal text-lg"><a href={AGENCY_CHECKOUT_URL}>Claim Agency License ($997)</a></Button>
            <p className="mt-3 text-xs text-muted-foreground">Client retainers are your own pricing; income is not guaranteed. SMS sending costs are separate.</p>
            <p className="mt-3 text-center text-xs text-muted-foreground">Secure checkout via Lemon Squeezy</p>
          </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-20">
        <div className="text-center">
          <h2 className="text-2xl font-bold sm:text-3xl">Frequently Asked Questions</h2>
          <p className="mt-2 text-sm text-muted-foreground">What contractors and agencies ask before buying.</p>
        </div>
        <div className="mt-8 space-y-4">
          {FAQS.map((f, i) => (
            <div key={f.q} className="panel p-5 sm:p-6">
              <div className="flex items-start gap-4">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary/15 font-mono text-xs font-bold text-primary">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="font-display text-base font-semibold sm:text-lg">{f.q}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="glow mt-6 rounded-2xl border border-primary/30 bg-primary/5 p-6 text-center sm:p-8">
          <div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
            ✓
          </div>
          <h3 className="mt-4 font-display text-xl font-bold text-primary sm:text-2xl">14-Day Money-Back Guarantee</h3>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
            Every license is covered by a 14-day no-questions-asked satisfaction guarantee. Test it on your spreadsheet risk-free.
          </p>
        </div>
      </section>
    </Shell>
  );
}
