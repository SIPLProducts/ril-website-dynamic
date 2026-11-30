import { describe, expect, it } from "vitest";
import { disclosurePage } from "@/lib/investor-pagination";

const documents = Array.from({ length: 23 }, (_, id) => ({ id }));

describe("Regulation 46 pagination", () => {
  it("shows ten ordered documents on the first page", () => {
    const result = disclosurePage(documents, 1);
    expect(result.documents).toEqual(documents.slice(0, 10));
    expect([result.start, result.end, result.total, result.totalPages]).toEqual([1, 10, 23, 3]);
  });

  it("keeps every document accessible across pages without repetition", () => {
    expect([1, 2, 3].flatMap((page) => disclosurePage(documents, page).documents)).toEqual(documents);
    expect(disclosurePage(documents, 3).documents).toEqual(documents.slice(20));
  });

  it("clamps the page when filtered results shrink", () => {
    const result = disclosurePage(documents.slice(0, 4), 3);
    expect(result.page).toBe(1);
    expect(result.documents).toEqual(documents.slice(0, 4));
  });

  it("handles empty results without a misleading range", () => {
    const result = disclosurePage([], 1);
    expect(result.documents).toEqual([]);
    expect([result.start, result.end, result.total]).toEqual([0, 0, 0]);
  });

  it("keeps long pagination compact with first, last and neighbouring pages", () => {
    expect(disclosurePage(Array.from({ length: 200 }, (_, id) => id), 10).pages).toEqual([1, 9, 10, 11, 20]);
  });
});