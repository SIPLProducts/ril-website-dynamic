import { describe, expect, it } from "vitest";
import { documentOpenTarget } from "@/routes/investors";

describe("Investor Relations document Open destination", () => {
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