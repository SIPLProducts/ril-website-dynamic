import { describe, expect, it } from "vitest";
import type { IrDocument } from "@/lib/investor-relations";
import { resolveRegulation46Policy } from "@/lib/regulation46-policy";

const document = (title: string, url = "/investors?cat=corporate-governance&sub=policies"): IrDocument => ({
  id: title, title, url, type: "Disclosure", date: "2026-11-30", published: true,
});

describe("Regulation 46 direct policy destinations", () => {
  it.each([
    ["Terms and conditions of appointment of the Independent Directors", "Terms of Appointment of Independent Directors"],
    ["Code of conduct of board of directors and senior management personnel", "Code of Conduct for Board & Senior Management"],
    ["Vigil Mechanism / Whistle Blower Policy", "Whistle Blower / Vigil Mechanism Policy"],
    ["Criteria of making payments to non-executive directors", "Criteria for payments to non-executive directors"],
    ["Policy on Materiality of Related Party Transactions", "Related Party Transaction Policy"],
    ["Policy for determining Material Subsidiaries", "Material Subsidiaries Policy"],
    ["Disclosure of the policy for determination of materiality of events or information", "Policy for Determination of Material Events"],
    ["Disclosure of contact details of key managerial personnel who are authorized for the purpose of determining materiality of an event or information and for the purpose of making disclosures to stock exchange(s)", "Contact Details of Key Managerial Personnel"],
    ["Dividend distribution policy", "Dividend Distribution Policy"],
  ])("resolves %s to its own uploaded PDF", (disclosure, policy) => {
    expect(resolveRegulation46Policy(document(disclosure), [document(policy, "storage:corporate-governance/policies/current.pdf")]))
      .toEqual({ kind: "pdf", url: "/files/corporate-governance/policies/current.pdf" });
  });

  it("preserves a PDF explicitly uploaded to Regulation 46", () => {
    expect(resolveRegulation46Policy(document("Whistle Blower Policy", "storage:shareholders-information/regulation-46/current.pdf"), [document("Whistle Blower Policy", "storage:other.pdf")]))
      .toEqual({ kind: "pdf", url: "/files/shareholders-information/regulation-46/current.pdf" });
  });

  it("uses an admin replacement without copying the old URL", () => {
    const disclosure = document("Dividend distribution policy");
    const old = { ...document("Dividend Distribution Policy", "storage:old.pdf"), date: "2025-11-30" };
    const current = document("Dividend Distribution Policy", "storage:replacement.pdf");
    expect(resolveRegulation46Policy(disclosure, [old, current])).toEqual({ kind: "pdf", url: "/files/replacement.pdf" });
  });

  it("never substitutes an unpublished or unrelated policy", () => {
    expect(resolveRegulation46Policy(document("Whistle Blower Policy"), [{ ...document("Whistle Blower Policy", "storage:private.pdf"), published: false }, document("Dividend Distribution Policy", "storage:dividend.pdf")]))
      .toEqual({ kind: "page", url: "/investors?cat=corporate-governance&sub=policies" });
  });

  it("does not guess that remuneration policy is non-executive payment criteria", () => {
    expect(resolveRegulation46Policy(document("Criteria of making payments to non-executive directors"), [document("Nomination & Remuneration Policy", "storage:remuneration.pdf")]))
      .toEqual({ kind: "page", url: "/investors?cat=corporate-governance&sub=policies" });
  });

  it("does not substitute event materiality policy for authorized officials' contact details", () => {
    expect(resolveRegulation46Policy(document("Contact details of key managerial personnel authorized for determining materiality of events"), [document("Policy for Determination of Material Events", "storage:materiality.pdf")]))
      .toEqual({ kind: "page", url: "/investors?cat=corporate-governance&sub=policies" });
  });

  it("rejects seeded sample PDFs and page links", () => {
    const sample = "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";
    expect(resolveRegulation46Policy(document("Dividend Distribution Policy", sample), [document("Dividend Distribution Policy")])).toEqual({ kind: "unavailable" });
  });

  it("normalizes legacy self-hosted file URLs to the current address", () => {
    expect(resolveRegulation46Policy(document("Whistle Blower Policy", "https://ril.siplproducts.com/files/policies/whistle.pdf"), []))
      .toEqual({ kind: "pdf", url: "/files/policies/whistle.pdf" });
  });

  it("restores the Independent Directors terms link to Policies without a genuine PDF", () => {
    expect(resolveRegulation46Policy(document("Terms and conditions of appointment of the Independent Directors"), [document("Terms of Appointment of Independent Directors", "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf")]))
      .toEqual({ kind: "page", url: "/investors?cat=corporate-governance&sub=policies" });
  });

  it("keeps absolute configured policy navigation on the current website address", () => {
    expect(resolveRegulation46Policy(document("Dividend Distribution Policy", "https://ril.siplproducts.com/investors?cat=corporate-governance&sub=policies"), []))
      .toEqual({ kind: "page", url: "/investors?cat=corporate-governance&sub=policies" });
  });

  it.each(["", "NA", "javascript:alert(1)", "//example.com/policies", "/\\example.com/policies", "storage:missing.pdf"])("does not invent navigation for %s", (url) => {
    const result = resolveRegulation46Policy(document("Dividend Distribution Policy", url), []);
    expect(result.kind).toBe(url.startsWith("storage:") ? "pdf" : "unavailable");
  });

  it("keeps non-policy disclosures outside the policy resolver", () => {
    expect(resolveRegulation46Policy(document("Financial results", "/investors?cat=financials"), [])).toEqual({ kind: "not-policy" });
  });

  it("matches new admin-created policies by exact normalized title", () => {
    expect(resolveRegulation46Policy(document("Cyber Security Policy"), [document("Cyber Security Policy", "storage:cyber.pdf")]))
      .toEqual({ kind: "pdf", url: "/files/cyber.pdf" });
  });
});