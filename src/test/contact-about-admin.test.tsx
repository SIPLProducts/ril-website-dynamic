import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
const state = vi.hoisted(() => ({ page: undefined as undefined | (() => ReactNode), editor: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({ createFileRoute: () => (options: { component: () => ReactNode }) => { state.page = options.component; return { useRouteContext: () => ({ staff: {} }) }; }, redirect: vi.fn() }));
vi.mock("@/lib/admin-auth", () => ({ getStaff: vi.fn() }));
vi.mock("@/components/admin/AdminShell", () => ({ AdminShell: ({ children }: { children: ReactNode }) => <div>{children}</div> }));
vi.mock("@/components/admin/HomeListEditor", () => ({ HomeListEditor: (props: Record<string, unknown>) => { state.editor(props); return <h2>{String(props["title"])}</h2>; } }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }) }) } }));
import "@/routes/admin.footer.contact";
import { ADMIN_MODULES } from "@/lib/admin-modules";
afterEach(cleanup);
describe("Contact & About office management", () => {
  it("provides all office fields in the existing Contact & About screen using the same records", () => {
    const Page = state.page!;
    render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><Page /></QueryClientProvider>);
    expect(screen.getByRole("heading", { name: "Contact & About" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Office locations" })).toBeTruthy();
    const props = state.editor.mock.calls[0]?.[0];
    expect(props?.table).toBe("contact_offices");
    expect(props?.fields.map((field: { key: string }) => field.key)).toEqual(["title", "city", "office_type", "address", "phone", "email", "fax", "details"]);
  });
  it("keeps Contact & About as the single office-management menu destination", () => {
    expect(ADMIN_MODULES.flatMap(module => module.children ?? []).some(item => item.to === "/admin/company/offices")).toBe(false);
    expect(ADMIN_MODULES.find(module => module.key === "footer")?.children?.find(item => item.key === "contact")?.to).toBe("/admin/footer/contact");
  });
});
