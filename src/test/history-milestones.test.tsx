import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HistoryMilestones } from "@/components/site/HistoryMilestones";

const items = [{ year: "1994", text: "Founded" }, { year: "1995", text: "Expanded" }];

describe("milestone year marquee", () => {
  beforeEach(() => { Element.prototype.scrollTo = vi.fn(); });
  afterEach(() => { cleanup(); vi.restoreAllMocks(); });

  it("renders a seamless duplicate of the years for the gliding rail", () => {
    render(<HistoryMilestones items={items} />);
    expect(screen.getAllByRole("tab")).toHaveLength(2);
    expect(screen.getByTestId("milestone-rail").querySelectorAll("button")).toHaveLength(4);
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
});
