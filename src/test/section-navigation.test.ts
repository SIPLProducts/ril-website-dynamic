import { describe, expect, it } from "vitest";
import { opensSectionTab, sectionForPath } from "@/components/site/SectionHeader";

describe("Dedicated section navigation", () => {
  it("opens Investors entry links in a new tab", () => {
    expect(opensSectionTab("/", "/investors?cat=financials")).toBe(true);
  });
  it("opens Sustainability and ESG entry links in a new tab", () => {
    expect(opensSectionTab("/careers", "/sustainability")).toBe(true);
    expect(opensSectionTab("/", "/esg/social")).toBe(true);
  });
  it("keeps relevant headings together in their own section tab", () => {
    expect(opensSectionTab("/investors", "/investors?cat=corporate-governance")).toBe(false);
    expect(opensSectionTab("/esg/social", "/esg/governance")).toBe(false);
    expect(opensSectionTab("/sustainability", "/esg/social")).toBe(false);
  });
  it("preserves unrelated navigation and identifies only actual section pages", () => {
    expect(opensSectionTab("/", "/careers")).toBe(false);
    expect(sectionForPath("/admin")).toBeNull();
    expect(sectionForPath("/investors")).toBe("investors");
    expect(sectionForPath("/esg/environmental")).toBe("sustainability");
  });
});