import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
const m = vi.hoisted(() => ({ insert: vi.fn(), upload: vi.fn(), uniform: vi.fn() }));
vi.mock("@/lib/site-settings.functions", () => ({ useSiteSettings: () => ({ imageDisplays: {} }) }));
vi.mock("@/lib/image-display-admin", () => ({ hasImageOptions: () => false, registerImageOptions: vi.fn() }));
vi.mock("@/lib/image-resolution", () => ({ DEFAULT_RESOLUTION: "1600x900", IMAGE_RESOLUTIONS: [], isVideo: () => false, uniformImage: m.uniform }));
vi.mock("@/lib/home-highlights-admin", () => ({ uploadHomeFile: m.upload, refreshHome: vi.fn(), removeHomeFile: vi.fn(), useHomePreview: () => null }));
vi.mock("@/components/admin/AdminDialog", () => ({
  AdminDialog: ({ children, footer }: { children: ReactNode; footer: ReactNode }) => <div role="dialog">{children}{footer}</div>,
  FormSection: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  FileDropzone: () => null,
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => ({ select: () => ({ order: async () => ({ data: [], error: null }) }), insert: m.insert }) } }));
import { HomeListEditor } from "@/components/admin/HomeListEditor";
afterEach(cleanup);
describe("simplified office dialog", () => {
  it("saves only the contact fields and publication state", async () => {
    m.insert.mockResolvedValue({ error: null });
    render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><HomeListEditor table="contact_offices" title="Office locations" help="Office manager" itemName="Office" icon={MapPin} fields={[
      { key: "title", label: "Office title", plain: true },
      { key: "address", label: "Address", long: true, plain: true },
      { key: "phone", label: "Phone", plain: true },
      { key: "email", label: "Email", plain: true },
    ]} /></QueryClientProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Add office" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Office title" }), { target: { value: "Mumbai test office" } });
    fireEvent.change(screen.getByRole("textbox", { name: "Address" }), { target: { value: "Supplied test address" } });
    fireEvent.change(screen.getByRole("textbox", { name: "Phone" }), { target: { value: "+91 22 1234 5678" } });
    fireEvent.change(screen.getByRole("textbox", { name: "Email" }), { target: { value: "office@example.com" } });
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Add office" }));
    await waitFor(() => expect(m.insert).toHaveBeenCalledWith({ title: "Mumbai test office", address: "Supplied test address", phone: "+91 22 1234 5678", email: "office@example.com", published: true, sort_order: 1 }));
  });
});
