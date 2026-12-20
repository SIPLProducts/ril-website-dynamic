import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { CareersBadgeLayout } from "@/components/site/CareersBadgeLayout";
vi.mock("@/components/site/Formatted", () => ({ Formatted: ({ text }: { text: string }) => text }));
afterEach(cleanup);
describe("Careers employer badges", () => {
  it("does not reserve an empty badge section when no image is published", () => {
    render(<CareersBadgeLayout badges={[{ id: "empty", image_url: " " }]}><p>Career cards</p></CareersBadgeLayout>);
    expect(screen.getByText("Career cards")).toBeVisible();
    expect(screen.queryByRole("complementary", { name: "Employer recognition" })).toBeNull();
  });
  it("shows uploaded badges and preserves both career cards", () => {
    render(<CareersBadgeLayout badges={[{ id: "badge", image_url: "/files/badge.png", title: "Employer recognition", caption: "Client supplied caption", alt_text: "Certification badge" }]}><p>Life at Ramky</p><p>Open Positions</p></CareersBadgeLayout>);
    expect(screen.getByRole("img", { name: "Certification badge" })).toHaveAttribute("src", "/files/badge.png");
    expect(screen.getByText("Client supplied caption")).toBeVisible();
    expect(screen.getByText("Life at Ramky")).toBeVisible();
    expect(screen.getByText("Open Positions")).toBeVisible();
  });
});
