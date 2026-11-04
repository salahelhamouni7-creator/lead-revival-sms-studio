import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { RedeemButton } from "@/components/RedeemModal";

export const CHECKOUT_URL =
  "https://dopamineos-pro.lemonsqueezy.com/checkout/buy/b68cabab-57cb-4b44-a672-764c1ff889a0";
export const AGENCY_CHECKOUT_URL =
  "https://dopamineos-pro.lemonsqueezy.com/checkout/buy/2cd881c1-16fe-42e9-9d2e-21f11e8d4eb1";

export function Shell({ children }: { children: ReactNode }) {
  const nav = "text-sm text-muted-foreground hover:text-foreground transition-colors";
  return (
    <div className="min-h-screen">
      <header className="print:hidden sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-primary text-primary-foreground glow">☠</span>
            DeadLead<span className="text-primary">AI</span>
          </Link>
          <nav className="flex items-center gap-4 sm:gap-6">
            <Link to="/dashboard" className={nav} activeProps={{ className: "text-primary" }}>Dashboard</Link>
            <Link to="/pricing" className={nav} activeProps={{ className: "text-primary" }}>Pricing</Link>
            <RedeemButton />
            <a href={CHECKOUT_URL} className="btn-primary hidden !px-4 !py-2 text-sm sm:inline-flex">Get $49 License</a>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="print:hidden border-t py-8 text-center text-xs text-muted-foreground">
        © 2026 DeadLead AI · Reactivate the cash already in your CRM.
      </footer>
    </div>
  );
}
