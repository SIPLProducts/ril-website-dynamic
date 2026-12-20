import { describe, expect, it } from "vitest";
import {
  vacancyFromRow,
  vacancyRequest,
  vacancySearch,
  type VacancyRow,
} from "@/lib/career-vacancies";

const row: VacancyRow = {
  id: "row-id",
  req_id: "3105",
  title: "Construction Manager",
  category: null,
  location: "Hyderabad",
  division: "Urban Infrastructure",
  published_date: "9 Oct 2026",
  experience: "",
  qualification: "",
  employment_type: "",
  description: "",
  deadline: "",
  vacancies: null,
  responsibilities: [],
  skills: [],
  published: true,
  sort_order: 0,
  created_at: "",
  updated_at: "",
};
describe("vacancy browsing rules", () => {
  it("combines title or requisition search with all three filters", () => {
    expect(
      vacancyRequest({
        q: "3105",
        business: "urban infrastructure",
        location: "hyderabad",
        category: "construction & infrastructure",
      }),
    ).toEqual({
      search_text: "3105",
      business_unit: "urban infrastructure",
      job_location: "hyderabad",
      job_category: "construction & infrastructure",
      requested_page: 1,
    });
  });
  it("clearing filters removes every search constraint", () => {
    expect(vacancyRequest({})).toEqual({
      search_text: "",
      business_unit: "",
      job_location: "",
      job_category: "",
      requested_page: 1,
    });
  });
  it("does not guess a category from the job title or business unit", () => {
    expect(vacancyFromRow(row).category).toBe("Other Positions");
    expect(vacancyFromRow({ ...row, category: "  Engineering & Technical  " }).category).toBe(
      "Engineering & Technical",
    );
  });
  it("keeps the requisition ID passed into the existing application workflow", () => {
    expect(vacancyFromRow(row).id).toBe("3105");
    expect(vacancyFromRow({ ...row, req_id: "" }).id).toBe("row-id");
  });
  it("does not invent vacancy headcounts or missing dates", () => {
    expect(vacancyFromRow(row)).not.toHaveProperty("vacancies");
    expect(vacancyFromRow({ ...row, published_date: "", vacancies: 4 })).toMatchObject({
      publishedDate: "",
      vacancies: 4,
    });
  });
  it("ignores invalid URL field types and normalizes page bounds for the request", () => {
    expect(vacancySearch({ q: ["ignored"], page: "invalid", category: null })).toEqual({});
    expect(vacancyRequest({ page: -3 }).requested_page).toBe(1);
    expect(vacancyRequest({ page: 2.9 }).requested_page).toBe(2);
  });
});
