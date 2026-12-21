import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Projects } from "@/components/site/sections";

vi.mock("@tanstack/react-query", async (importOriginal) => ({
  ...await importOriginal<typeof import("@tanstack/react-query")>(),
  useQuery: () => ({ data: {
  landmarkEyebrow: "Projects", landmarkTitle: "Landmark Engineering",
  landmarks: [
    { id: "a", name: "First project", image: "/first.jpg", fit: "cover", detail: "First details" },
    { id: "b", name: "Second project", image: "/second.jpg", fit: "cover", detail: "Second details" },
  ],
} }) }));
vi.mock("@/lib/site-settings.functions", () => ({ useSiteSettings: () => ({ imageDisplays: {} }) }));
vi.mock("@/components/site/Formatted", () => ({ Formatted: ({ text }: { text: string }) => text }));
vi.mock("@/components/site/AdjustableImage", () => ({ AdjustableImage: (props: React.ImgHTMLAttributes<HTMLImageElement>) => <img {...props} /> }));
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });
const shown = (name: string) => screen.getAllByRole("heading", { name }).length > 0;
describe("Accessible landmark slideshow", () => {
  it("rotates only while playing and can be paused", () => {
    vi.useFakeTimers();
    render(<Projects />);
    act(() => vi.advanceTimersByTime(6000));
    expect(shown("Second project")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Pause project slideshow" }));
    act(() => vi.advanceTimersByTime(12000));
    expect(shown("Second project")).toBe(true);
    expect(screen.getByRole("button", { name: "Play project slideshow" })).toBeVisible();
  });
  it("manual navigation stops automatic rotation", () => {
    vi.useFakeTimers();
    render(<Projects />);
    fireEvent.click(screen.getByRole("button", { name: "Next project" }));
    act(() => vi.advanceTimersByTime(6000));
    expect(shown("Second project")).toBe(true);
    expect(screen.getByRole("button", { name: "Play project slideshow" })).toBeVisible();
  });
  it("starts static under reduced motion but allows explicit playback", () => {
    vi.useFakeTimers();
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() } as unknown as MediaQueryList);
    render(<Projects />);
    act(() => vi.advanceTimersByTime(6000));
    expect(shown("First project")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Play project slideshow" }));
    act(() => vi.advanceTimersByTime(6000));
    expect(shown("Second project")).toBe(true);
  });
});