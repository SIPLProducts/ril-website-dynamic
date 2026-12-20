import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Award } from "lucide-react";
const m = vi.hoisted(() => ({ insert: vi.fn(), upload: vi.fn(), uniform: vi.fn(), file: new File(["badge"], "badge.png", { type: "image/png" }) }));
vi.mock("@/lib/site-settings.functions", () => ({ useSiteSettings: () => ({ imageDisplays: {} }) }));
vi.mock("@/lib/image-display-admin", () => ({ hasImageOptions: () => false, registerImageOptions: vi.fn() }));
vi.mock("@/lib/image-resolution", () => ({ DEFAULT_RESOLUTION: "1600x900", IMAGE_RESOLUTIONS: [], isVideo: () => false, uniformImage: m.uniform }));
vi.mock("@/lib/home-highlights-admin", () => ({ uploadHomeFile: m.upload, refreshHome: vi.fn(), removeHomeFile: vi.fn(), useHomePreview: () => null }));
vi.mock("@/components/admin/AdminDialog", () => ({
  AdminDialog: ({ children, footer }: { children: ReactNode; footer: ReactNode }) => <div role="dialog">{children}{footer}</div>,
  FormSection: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  FileDropzone: ({ onFile }: { onFile: (file: File) => void }) => <button onClick={() => onFile(m.file)}>Upload badge</button>,
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => ({ select: () => ({ order: async () => ({ data: [], error: null }) }), insert: m.insert }) } }));
import { HomeListEditor } from "@/components/admin/HomeListEditor";
afterEach(cleanup);
describe("Admin badge upload", () => {
  it("saves the uploaded original file and publication choice without cropping it", async () => {
    m.insert.mockResolvedValue({ error: null });
    m.upload.mockResolvedValue("storage:home/careers_badges/badge.png");
    render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><HomeListEditor table="careers_badges" title="Employer badges" help="Badge manager" itemName="Badge" icon={Award} withImage fields={[]} /></QueryClientProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Add badge" }));
    fireEvent.click(screen.getByRole("button", { name: "Upload badge" }));
    fireEvent.click(screen.getByRole("switch"));
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Add badge" }));
    await waitFor(() => expect(m.insert).toHaveBeenCalledWith({ image_url: "storage:home/careers_badges/badge.png", published: false, sort_order: 1 }));
    expect(m.upload).toHaveBeenCalledWith("careers_badges", m.file);
    expect(m.uniform).not.toHaveBeenCalled();
  });
});
