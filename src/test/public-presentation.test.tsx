import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PublicPresentation } from "@/components/site/PublicPresentation";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });
describe("Public progressive presentation", () => {
  it("keeps content visible and gives keyboard users a main-content destination", () => {
    render(<PublicPresentation pageKey="/contact"><main><h1>Contact Us</h1></main></PublicPresentation>);
    expect(screen.getByRole("link", { name: "Skip to main content" })).toHaveAttribute("href", "#main-content");
    expect(screen.getByRole("main")).toHaveAttribute("id", "main-content");
    expect(screen.getByRole("heading", { name: "Contact Us" })).toBeVisible();
  });
  it("does not start presentation animation for reduced motion", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() } as unknown as MediaQueryList);
    render(<PublicPresentation pageKey="/careers"><main><h1>People & Careers</h1></main></PublicPresentation>);
    expect(screen.getByRole("main")).not.toHaveClass("page-enter");
    expect(screen.getByRole("heading", { name: "People & Careers" })).toBeVisible();
  });
  it("enhances the new destination after navigation and cleans up the old landmark", () => {
    const { rerender } = render(<PublicPresentation pageKey="/first"><main key="first" id="original"><h1>First</h1></main></PublicPresentation>);
    const previous = screen.getByRole("main");
    rerender(<PublicPresentation pageKey="/second"><main key="second"><h1>Second</h1></main></PublicPresentation>);
    expect(previous).toHaveAttribute("id", "original");
    expect(screen.getByRole("main")).toHaveAttribute("id", "main-content");
  });
});