import { describe, expect, it } from "vitest";
import { getEsgSection } from "@/lib/esg-sections";

/**
 * The Sustainability pages render an "In Detail" block only when the page
 * actually has accordion content. ESG Rating must never show that heading,
 * so it must stay free of accordion rows in the code defaults.
 */
describe("ESG Rating detail section", () => {
  it("has no accordion content, so no In Detail block is rendered", () => {
    const rating = getEsgSection("esg-rating");
    expect(rating).toBeDefined();
    expect(rating?.accordions).toHaveLength(0);
  });

  it("keeps the In Detail content on the pages that use it", () => {
    for (const slug of ["environmental", "social", "governance", "policies"]) {
      expect(getEsgSection(slug)?.accordions.length, slug).toBeGreaterThan(0);
    }
  });
});
