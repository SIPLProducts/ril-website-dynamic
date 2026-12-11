import { describe, expect, it } from "vitest";
import { SUSTAINABILITY_FOOTER_LINKS } from "@/lib/footer-sustainability";
import { getEsgSection } from "@/lib/esg-sections";

describe("editable Sustainability footer destinations", () => {
  it("offers all six real same-site Sustainability pages", () => {
    expect(SUSTAINABILITY_FOOTER_LINKS.map((link) => link.href)).toEqual([
      "/esg/policies", "/esg/environmental", "/esg/social", "/esg/governance",
      "/esg/esg-reporting", "/esg/esg-rating",
    ]);
    for (const link of SUSTAINABILITY_FOOTER_LINKS) {
      expect(getEsgSection(link.href.slice(5))?.slug).toBe(link.href.slice(5));
    }
  });
});
