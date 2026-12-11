import { useState } from "react";
import { fireEvent, render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { HeaderDropdown } from "@/components/site/HeaderDropdown";

function Fixture() {
  const [active, setActive] = useState<string | null>(null);
  return (
    <HeaderDropdown
      id="investors"
      label="Investors"
      active={active}
      onChange={setActive}
      style={{}}
      mega
      link={<a href="/investors">Investors</a>}
    >
      <a href="/investors?cat=financials&sub=quarterly-results">Quarterly Results</a>
    </HeaderDropdown>
  );
}
afterEach(cleanup);
describe("Header dropdown interaction", () => {
  it("toggles the submenu without activating the parent page link", () => {
    render(<Fixture />);
    const toggle = screen.getByRole("button", { name: "Investors submenu" });
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("link", { name: "Quarterly Results" }).getAttribute("href")).toBe(
      "/investors?cat=financials&sub=quarterly-results",
    );
    fireEvent.click(toggle);
    expect(screen.queryByRole("link", { name: "Quarterly Results" })).toBeNull();
  });
  it("closes on Escape and returns keyboard focus to the submenu toggle", () => {
    render(<Fixture />);
    const toggle = screen.getByRole("button", { name: "Investors submenu" });
    fireEvent.click(toggle);
    screen.getByRole("link", { name: "Quarterly Results" }).focus();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(toggle);
  });
  it("closes when clicking outside the header dropdown", () => {
    render(<Fixture />);
    const toggle = screen.getByRole("button", { name: "Investors submenu" });
    fireEvent.click(toggle);
    fireEvent.pointerDown(document.body);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });
});
