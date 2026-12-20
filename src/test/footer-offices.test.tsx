import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
const state = vi.hoisted(() => ({ offices: [] as Record<string, string>[] }));
vi.mock("@tanstack/react-router", () => ({ useLocation: () => ({ pathname: "/" }) }));
vi.mock("@/lib/site-settings.functions", () => ({ useSiteSettings: () => ({ imageDisplays: {} }) }));
vi.mock("@/lib/footer.functions", () => ({ footerQuery: () => ({ queryKey: ["footer"] }) }));
vi.mock("@/lib/page-lists.functions", () => ({ pageListQuery: (table: string) => ({ queryKey: ["page-list", table] }) }));
vi.mock("@tanstack/react-query", () => ({ useQuery: (options: { queryKey: string[]; enabled?: boolean }) => ({ data: options.queryKey[0] === "page-list" && options.enabled !== false ? state.offices : undefined }) }));
import { SiteFooter } from "@/components/site/SiteFooter";
afterEach(() => { cleanup(); state.offices = []; });
describe("shared footer office contacts", () => {
  it("uses Admin office records and replaces the legacy single address", () => {
    state.offices = [{ id: "mumbai", title: "Mumbai test office", address: "Supplied test address", phone: "+91 22 1234 5678", email: "office@example.com" }];
    render(<SiteFooter />);
    expect(screen.getByRole("link", { name: "office@example.com" })).toHaveAttribute("href", "mailto:office@example.com");
    expect(screen.getByRole("link", { name: "+91 22 1234 5678" })).toHaveAttribute("href", "tel:+912212345678");
    expect(screen.queryByText(/Ramky Grandiose/)).toBeNull();
  });
  it("retains existing footer contact details until an office is published", () => {
    render(<SiteFooter />);
    expect(screen.getByRole("link", { name: "+91 40 2301 5000" })).toHaveAttribute("href", "tel:+914023015000");
  });
});