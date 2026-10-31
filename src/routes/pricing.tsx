import { createFileRoute } from "@tanstack/react-router";
import { Shell, CHECKOUT_URL } from "@/components/Shell";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — DeadLead AI $49 Lifetime Launch License" },
      { name: "description", content: "One payment of $49. Lifetime access to DeadLead AI database reactivation." },
      { property: "og:title", content: "DeadLead AI — $49 Lifetime License" },
      { property: "og:description", content: "Unlimited reactivation campaigns for a one-time $49." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Pricing,
});

const FEATURES = [
  "Unlimited CSV / Excel uploads",
  "AI 9-word SMS hook generator",
  "Industry templates: HVAC, Roofing, Dentistry, Med Spa",
  "Automated reply handling & calendar booking",
  "Found Cash ROI reporting dashboard",
  "All future updates included",
  "No monthly fees, ever",
];

function Pricing() {
  return (
    <Shell>
      <section className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-4xl font-extrabold sm:text-5xl">One price. <span className="text-primary">Forever.</span></h1>
        <p className="mt-3 text-muted-foreground">Launch pricing — goes up soon.</p>
        <div className="panel glow mt-10 p-8 text-left">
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
      </section>
    </Shell>
  );
}
