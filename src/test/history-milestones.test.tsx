import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HistoryMilestones } from "@/components/site/HistoryMilestones";

const items = [{ year: "1994", text: "Founded" }, { year: "1995", text: "Expanded" }];

describe("milestone playback", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("IntersectionObserver", class {
      constructor(private callback: (entries: { isIntersecting: boolean }[]) => void) {}
      observe() { this.callback([{ isIntersecting: true }]); }
      disconnect() {}
    });
    Element.prototype.scrollTo = vi.fn();
  });
  afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  it("advances automatically and wraps to the first milestone", () => {
    render(<HistoryMilestones items={items} />);
    act(() => { vi.advanceTimersByTime(4000); });
    expect(screen.getByRole("tab", { selected: true })).toHaveTextContent("1995");
    act(() => { vi.advanceTimersByTime(4000); });
    expect(screen.getByRole("tab", { selected: true })).toHaveTextContent("1994");
  });

  it("pauses and resumes through the playback control", () => {
    render(<HistoryMilestones items={items} />);
    fireEvent.click(screen.getByRole("button", { name: "Pause auto-scroll" }));
    act(() => { vi.advanceTimersByTime(8000); });
    expect(screen.getByRole("tab", { selected: true })).toHaveTextContent("1994");
    fireEvent.click(screen.getByRole("button", { name: "Start auto-scroll" }));
    act(() => { vi.advanceTimersByTime(4000); });
    expect(screen.getByRole("tab", { selected: true })).toHaveTextContent("1995");
  });

  it("keeps a manually selected milestone until playback is restarted", () => {
    render(<HistoryMilestones items={items} />);
    fireEvent.click(screen.getByRole("tab", { name: /1995/ }));
    act(() => { vi.advanceTimersByTime(8000); });
    expect(screen.getByRole("tab", { selected: true })).toHaveTextContent("1995");
    expect(screen.getByRole("button", { name: "Start auto-scroll" })).toBeEnabled();
  });

  it("starts paused when reduced motion is requested", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() } as unknown as MediaQueryList);
    render(<HistoryMilestones items={items} />);
    act(() => { vi.advanceTimersByTime(4000); });
    expect(screen.getByRole("tab", { selected: true })).toHaveTextContent("1994");
    expect(screen.getByRole("button", { name: "Start auto-scroll" })).toBeEnabled();
  });
});