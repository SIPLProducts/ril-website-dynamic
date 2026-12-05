import { describe, expect, it } from "vitest";
import { documentOpenTarget } from "@/routes/investors";
import { brandedDocumentHref, safeDocumentUrl } from "@/lib/investor-document";

describe("Investor Relations document Open destination", () => {
  it("keeps the branded tab and embedded PDF on the active server", () => {
    const href = brandedDocumentHref("/files/financials/Q1.pdf", "Q1 Results");
    expect(href).not.toBeNull();
    for (const origin of ["http://10.200.1.8", "https://38.31.132.10", "https://ril.siplproducts.com"]) {
      const tab = new URL(href ?? "", origin);
      expect(tab.origin).toBe(origin);
      expect(tab.pathname).toBe("/document");
      expect(tab.searchParams.get("url")).toBe("/files/financials/Q1.pdf");
      expect(tab.searchParams.get("title")).toBe("Q1 Results");
    }
  });

  it("rejects unsafe and recursive viewer destinations", () => {
    for (const url of ["javascript:alert(1)", "//external.example/a.pdf", "/\\external.example/a.pdf", "data:text/html,test", "/document?url=/document", "https://user:password@example.com/a.pdf"]) {
      expect(safeDocumentUrl(url)).toBeNull();
    }
    expect(safeDocumentUrl("https://client.example/Q1.pdf")).toBe("https://client.example/Q1.pdf");
  });

  it("opens quarterly PDFs in a new tab across legacy and current upload paths", () => {
    expect(documentOpenTarget("/__l5e/assets-v1/1a40e113-efe0-43c9-bd38-cc064c0aec84/Q1_26-27.pdf")).toBe("_blank");
    expect(documentOpenTarget("/files/financials/quarterly-results/Q2_2026-27.pdf")).toBe("_blank");
    expect(documentOpenTarget("https://client.example/results/Q1.pdf?download=1#page=2")).toBe("_blank");
  });

  it("preserves same-tab navigation for website pages", () => {
    expect(documentOpenTarget("/investors?cat=corporate-governance&sub=policies")).toBeUndefined();
    expect(documentOpenTarget("/#board-of-directors")).toBeUndefined();
  });
});