import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { RedeemButton } from "@/components/RedeemModal";
import { AgencyLogo } from "@/components/AgencyLogo";
import { LaunchBuffBadge } from "@/components/LaunchBuffBadge";
import { brandStyle, type Brand } from "@/lib/branding";
import { Button } from "@/components/ui/button";

export const CHECKOUT_URL =
  "https://dopamineos-pro.lemonsqueezy.com/checkout/buy/b68cabab-57cb-4b44-a672-764c1ff889a0";
export const AGENCY_CHECKOUT_URL =
  "https://dopamineos-pro.lemonsqueezy.com/checkout/buy/2cd881c1-16fe-42e9-9d2e-21f11e8d4eb1";

export function Shell({ children, brand, featuredBadge }: { children: ReactNode; brand?: Brand; featuredBadge?: boolean }) {
  const nav = "text-sm text-muted-foreground hover:text-foreground transition-colors";
  return (
    <div className="min-h-screen" style={brand ? brandStyle(brand) : undefined}>
      <header className="print:hidden sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="flex min-w-0 items-center gap-2 break-words font-display text-lg font-bold">
            {brand?.on ? <><AgencyLogo src={brand.logo} name={brand.name} className="h-8 w-16" /><span className="max-w-64 break-words">{brand.name.trim() || "DeadLead AI"}</span></> : <>
            <span className="grid h-7 w-7 place-items-center rounded-md bg-primary text-primary-foreground glow">☠</span>
            DeadLead<span className="text-primary">AI</span>
            </>}
          </Link>
          <nav className="flex flex-wrap items-center gap-3 sm:gap-5" aria-label="Main navigation">
            <Link to="/dashboard" className={nav} activeProps={{ className: "text-primary" }}>Dashboard</Link>
            <Link to="/pricing" className={nav} activeProps={{ className: "text-primary" }}>Pricing</Link>
            <Button asChild variant="outline" size="sm" className="hidden md:inline-flex"><Link to="/pricing">Agency White-Label ($997)</Link></Button>
            <RedeemButton />
            <a href={CHECKOUT_URL} className="btn-primary hidden !px-4 !py-2 text-sm sm:inline-flex">Get $49 License</a>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="print:hidden border-t py-8 text-center text-xs text-muted-foreground">
        {featuredBadge ? (
          <div className="mb-5 flex justify-center">
            <LaunchBuffBadge />
          </div>
        ) : null}
        © 2026 {brand?.on && brand.name.trim() ? brand.name : "DeadLead AI"} · Reactivate the cash already in your CRM.
      </footer>
    </div>
  );
}
