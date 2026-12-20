import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HistoryMilestones } from "@/components/site/HistoryMilestones";

const items = [{ year: "1994", text: "Founded" }, { year: "1995", text: "Expanded" }];

describe("milestone cursor navigation", () => {
  beforeEach(() => { Element.prototype.scrollTo = vi.fn(); });
  afterEach(() => { cleanup(); vi.restoreAllMocks(); });

  it("renders each selectable year once", () => {
    render(<HistoryMilestones items={items} />);
    expect(screen.getAllByRole("tab")).toHaveLength(2);
    expect(screen.getByTestId("milestone-rail").querySelectorAll("button")).toHaveLength(2);
  });

  it("selecting a year shows that milestone", () => {
    render(<HistoryMilestones items={items} />);
    fireEvent.click(screen.getByRole("tab", { name: /1995/ }));
    expect(screen.getByRole("tab", { selected: true })).toHaveTextContent("1995");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Expanded");
  });

  it("stays static without duplicates when reduced motion is requested", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() } as unknown as MediaQueryList);
    render(<HistoryMilestones items={items} />);
    expect(screen.getByTestId("milestone-rail").querySelectorAll("button")).toHaveLength(2);
  });

  it("does not select a year just because the cursor enters it", () => {
    render(<HistoryMilestones items={items} />);
    fireEvent.pointerEnter(screen.getByRole("tab", { name: /1995/ }), { pointerType: "mouse" });
    expect(screen.getByRole("tab", { selected: true })).toHaveTextContent("1994");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Founded");
  });

  it("preserves arrow, home and end selection", () => {
    render(<HistoryMilestones items={items} />);
    const years = screen.getByRole("tablist", { name: "Milestone years" });
    fireEvent.keyDown(years, { key: "ArrowRight" });
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Expanded");
    fireEvent.keyDown(years, { key: "Home" });
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Founded");
    fireEvent.keyDown(years, { key: "End" });
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Expanded");
    fireEvent.keyDown(years, { key: "ArrowLeft" });
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Founded");
  });

  it("scrolls right and left according to cursor position, and stops on pointer down", () => {
    let callback: FrameRequestCallback | undefined;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((next) => { callback = next; return 1; });
    const cancel = vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
    render(<HistoryMilestones items={items} />);
    const rail = screen.getByTestId("milestone-rail");
    vi.spyOn(rail, "getBoundingClientRect").mockReturnValue({ left: 0, width: 1000 } as DOMRect);
    rail.scrollLeft = 100;
    const move = (x: number) => {
      const event = new Event("pointermove", { bubbles: true });
      Object.assign(event, { pointerType: "mouse", buttons: 0, clientX: x });
      fireEvent(rail, event);
    };
    move(950);
    callback?.(0);
    callback?.(16);
    expect(rail.scrollLeft).toBeGreaterThan(100);
    fireEvent.pointerDown(rail);
    expect(cancel).toHaveBeenCalled();
    const right = rail.scrollLeft;
    move(50);
    callback?.(32);
    callback?.(48);
    expect(rail.scrollLeft).toBeLessThan(right);
    fireEvent.pointerLeave(rail);
    expect(cancel).toHaveBeenCalledTimes(2);
  });
});
