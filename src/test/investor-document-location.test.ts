import { describe, expect, it } from "vitest";
import { FAMILIARIZATION_SECTION, IR_CATEGORIES, IR_SECTIONS, permitsTextOnly, withDocuments } from "@/lib/investor-relations";

describe("Investor Relations document placement", () => {
  it("registers Familiarization Program in Corporate Governance for the existing admin editor", () => {
    const governance = IR_CATEGORIES.find((category) => category.slug === "corporate-governance");
    expect(governance?.subTabs.map((tab) => tab.slug)).toEqual(["board-and-committees", "policies", "cg-report", "familiarization-program"]);
    expect(IR_SECTIONS.find((section) => section.key === FAMILIARIZATION_SECTION)?.layout).toBe("repository");
  });

  it("permits text without an uploaded file only in Familiarization Program", () => {
    expect(permitsTextOnly(FAMILIARIZATION_SECTION, "<p>Independent director orientation</p>")).toBe(true);
    expect(permitsTextOnly("corporate-governance/policies", "Independent director orientation")).toBe(false);
    expect(permitsTextOnly(FAMILIARIZATION_SECTION, "<p><br></p>")).toBe(false);
  });

  it("reads client-managed text and attachments into the new tab without sample content", () => {
    const row = { id: "orientation", section_key: FAMILIARIZATION_SECTION, title: "Director orientation", doc_type: "Program", doc_date: "2026-11-30", fy_year: null, quarter: null, disclosure_category: null, version: null, description: "Board orientation details", url: "storage:orientation.pdf", published: true, sort_order: 0 };
    const tab = withDocuments([row]).find((category) => category.slug === "corporate-governance")?.subTabs.find((tab) => tab.slug === "familiarization-program");
    expect(tab?.documents.map(({ description, url }) => ({ description, url }))).toEqual([{ description: "Board orientation details", url: "storage:orientation.pdf" }]);
    expect(withDocuments([]).find((category) => category.slug === "corporate-governance")?.subTabs.find((tab) => tab.slug === "familiarization-program")?.documents).toEqual([]);
  });
  it("places Terms of Appointment of Independent Directors only under Corporate Governance Policies", () => {
    const locations = IR_CATEGORIES.flatMap((category) =>
      category.subTabs.flatMap((tab) =>
        tab.documents
          .filter((document) => document.title === "Terms of Appointment of Independent Directors")
          .map(() => `${category.slug}/${tab.slug}`),
      ),
    );
    expect(locations).toEqual(["corporate-governance/policies"]);
  });
});