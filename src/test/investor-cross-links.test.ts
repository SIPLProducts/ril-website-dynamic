import { describe, expect, it } from "vitest";
import type { IrDocument } from "@/lib/investor-relations";
import { resolveRegulation46Policy } from "@/lib/regulation46-policy";
import { crossPageTarget } from "@/routes/investors";

const POLICIES = { cat: "corporate-governance", sub: "policies" };
const SHAREHOLDING = { cat: "stock-exchange-filings", sub: "shareholding-pattern" };

const document = (title: string, url = "/investors?cat=corporate-governance&sub=policies"): IrDocument => ({
  id: title, title, url, type: "Disclosure", date: "2026-11-30", published: true,
});

describe("Investor Relations cross-page card links", () => {
  it("opens the Independent Directors appointment terms as a document while reading Policies", () => {
    expect(crossPageTarget("Terms of Appointment of Independent Directors", POLICIES)).toBeNull();
  });

  it("keeps a card that already sits on its own page from rendering a dead link", () => {
    expect(crossPageTarget("Shareholding Pattern", SHAREHOLDING)).toBeNull();
  });

  it("still sends a card to the sub-page that owns its topic", () => {
    expect(crossPageTarget("Shareholding Pattern", POLICIES)).toEqual(["stock-exchange-filings", "shareholding-pattern"]);
    expect(crossPageTarget("Familiarization programmes of Independent Directors", POLICIES)).toEqual(["corporate-governance", "board-and-committees"]);
  });

  it("keeps the Regulation 46 disclosure navigating to Corporate Governance Policies", () => {
    expect(resolveRegulation46Policy(document("Terms and conditions of appointment of the Independent Directors"), []))
      .toEqual({ kind: "page", url: "/investors?cat=corporate-governance&sub=policies" });
  });
});
