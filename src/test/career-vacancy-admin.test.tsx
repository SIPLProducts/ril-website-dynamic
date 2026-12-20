import type { ComponentType, ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const mocks = vi.hoisted(() => ({
  update: vi.fn(),
  insert: vi.fn(),
  saved: vi.fn(),
  row: {
    id: "vacancy-id",
    req_id: "3105",
    title: "Construction Manager",
    location: "Hyderabad",
    division: "Urban Infrastructure",
    category: "Engineering & Technical",
    published_date: "9 Oct 2026",
    published: true,
    sort_order: 0,
  } as Record<string, unknown> | null,
}));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (config: object) => ({
    ...config,
    useRouteContext: () => ({ staff: {} }),
  }),
  redirect: vi.fn(),
}));
vi.mock("@/lib/admin-auth", () => ({ getStaff: vi.fn() }));
vi.mock("@/components/admin/AdminShell", () => ({
  AdminShell: ({ children }: { children: ReactNode }) => children,
}));
vi.mock("@/components/admin/AdminDialog", () => ({
  AdminDialog: ({ children, footer }: { children: ReactNode; footer: ReactNode }) => (
    <div>
      {children}
      {footer}
    </div>
  ),
  FormSection: ({ children }: { children: ReactNode }) => children,
  FileDropzone: () => null,
}));
vi.mock("@/components/admin/CareersList", () => ({
  CareersList: ({
    table,
    renderDialog,
  }: {
    table: string;
    renderDialog: (row: unknown, order: number, close: () => void, saved: () => void) => ReactNode;
  }) => (table === "career_vacancies" ? renderDialog(mocks.row, 3, () => {}, mocks.saved) : null),
  toLines: () => "",
  lines: (s: string) => s.split("\n").filter(Boolean),
  removeStored: vi.fn(),
  uploadImage: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: { positions_intro: "Careers intro" }, error: null }),
        }),
      }),
      update: (payload: unknown) => ({
        eq: (_key: string, id: string) => mocks.update(payload, id),
      }),
      insert: mocks.insert,
    }),
  },
}));
import { Route } from "@/routes/admin.careers.positions";
const Page = (Route as unknown as { component: ComponentType }).component;
function mount() {
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <Page />
    </QueryClientProvider>,
  );
}
afterEach(cleanup);
beforeEach(() => {
  mocks.update.mockReset().mockResolvedValue({ error: null });
  mocks.insert.mockReset().mockResolvedValue({ error: null });
  mocks.saved.mockReset();
});
describe("Admin vacancy categories", () => {
  it("saves a client-entered category on the same existing vacancy without changing its requisition or publication", async () => {
    mocks.row = {
      id: "vacancy-id",
      req_id: "3105",
      title: "Construction Manager",
      location: "Hyderabad",
      division: "Urban Infrastructure",
      category: "Engineering & Technical",
      published_date: "9 Oct 2026",
      published: true,
      sort_order: 0,
    };
    mount();
    expect(screen.getByLabelText("Category")).toHaveValue("Engineering & Technical");
    fireEvent.change(screen.getByLabelText("Category"), {
      target: { value: "  Client custom department  " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() =>
      expect(mocks.update).toHaveBeenCalledWith(
        expect.objectContaining({
          category: "Client custom department",
          req_id: "3105",
          published: true,
        }),
        "vacancy-id",
      ),
    );
    expect(mocks.insert).not.toHaveBeenCalled();
    expect(mocks.saved).toHaveBeenCalledOnce();
  });
  it("lets a new vacancy keep its category blank without creating a category record", async () => {
    mocks.row = null;
    mount();
    fireEvent.click(screen.getByRole("button", { name: "Add vacancy" }));
    await waitFor(() =>
      expect(mocks.insert).toHaveBeenCalledWith(
        expect.objectContaining({ category: "", sort_order: 3, published: true }),
      ),
    );
    expect(mocks.update).not.toHaveBeenCalled();
  });
});
