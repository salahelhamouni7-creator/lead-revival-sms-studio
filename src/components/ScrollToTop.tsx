import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";

/**
 * Scrolls the window to the top of the page whenever the route changes, so a
 * link clicked at the bottom of a long page (e.g. Pricing from the landing
 * page footer) always lands at the top of the new page.
 */
export function ScrollToTop() {
  const location = useRouterState({ select: (s) => s.location });
  const { pathname, hash } = location;

  useEffect(() => {
    // Hash links target a spot on the page, so leave those alone.
    if (hash) return;
    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, left: 0, behavior: reduceMotion ? "auto" : "smooth" });
  }, [pathname, hash]);

  return null;
}
