import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

// The router context is faked so the test can drive route changes directly.
const state = vi.hoisted(() => ({
  location: { pathname: "/pricing", hash: "" as string },
}));

vi.mock("@tanstack/react-router", () => ({
  useRouterState: (opts: { select: (s: { location: unknown }) => unknown }) =>
    opts.select({ location: state.location }),
}));

import { ScrollToTop } from "@/components/ScrollToTop";

const scrollTo = () => window.scrollTo as unknown as ReturnType<typeof vi.fn>;

describe("ScrollToTop", () => {
  beforeEach(() => {
    Object.defineProperty(window, "scrollTo", {
      writable: true,
      configurable: true,
      value: vi.fn(),
    });
    state.location = { pathname: "/pricing", hash: "" };
  });

  it("scrolls smoothly to the top when the route changes", () => {
    const { rerender } = render(<ScrollToTop />);
    expect(scrollTo()).toHaveBeenCalledWith(
      expect.objectContaining({ top: 0, left: 0, behavior: "smooth" }),
    );

    scrollTo().mockClear();
    state.location = { pathname: "/dashboard", hash: "" };
    rerender(<ScrollToTop />);

    expect(scrollTo()).toHaveBeenCalledWith(
      expect.objectContaining({ top: 0, left: 0, behavior: "smooth" }),
    );
  });

  it("leaves the scroll alone for in-page hash links", () => {
    const { rerender } = render(<ScrollToTop />);
    scrollTo().mockClear();

    state.location = { pathname: "/pricing", hash: "#agency" };
    rerender(<ScrollToTop />);

    expect(scrollTo()).not.toHaveBeenCalled();
  });

  it("jumps instead of animating when reduced motion is preferred", () => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      configurable: true,
      value: (query: string) => ({
        matches: true,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => {},
      }),
    });

    render(<ScrollToTop />);

    expect(scrollTo()).toHaveBeenCalledWith(
      expect.objectContaining({ top: 0, behavior: "auto" }),
    );
  });
});
