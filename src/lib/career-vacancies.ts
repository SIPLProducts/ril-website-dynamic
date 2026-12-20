import type { Database } from "@/integrations/supabase/types";
import type { Vacancy } from "@/lib/careers";

export const CATEGORY_SUGGESTIONS = [
  "Engineering & Technical",
  "Project Management",
  "Construction & Infrastructure",
  "Operations & Maintenance",
  "Finance & Accounts",
  "Human Resources",
  "Information Technology",
  "Sales & Business Development",
  "Administration & Support",
];
export type VacancyFilters = {
  q?: string;
  business?: string;
  location?: string;
  category?: string;
  page?: number;
};
export type VacancyOption = { value: string; label: string };
export type VacancyResults = {
  vacancies: Vacancy[];
  total: number;
  allTotal: number;
  page: number;
  categories: (VacancyOption & { count: number })[];
  businessUnits: VacancyOption[];
  locations: VacancyOption[];
};
export type VacancyRow = Database["public"]["Tables"]["career_vacancies"]["Row"];
export type VacancySearchResult = Omit<VacancyResults, "vacancies"> & { rows: VacancyRow[] };

export function vacancySearch(raw: Record<string, unknown>): VacancyFilters {
  const result: VacancyFilters = {};
  for (const key of ["q", "business", "location", "category"] as const) {
    if (typeof raw[key] === "string" && raw[key] !== "") result[key] = raw[key];
  }
  if (typeof raw["page"] === "number" && Number.isFinite(raw["page"])) result.page = raw["page"];
  return result;
}

export function vacancyRequest(filters: VacancyFilters) {
  return {
    search_text: filters.q ?? "",
    business_unit: filters.business ?? "",
    job_location: filters.location ?? "",
    job_category: filters.category ?? "",
    requested_page: Math.max(1, Math.min(1000000, Math.floor(filters.page ?? 1))),
  };
}

export function vacancyFromRow(row: VacancyRow): Vacancy {
  const strings = (value: unknown) =>
    Array.isArray(value)
      ? value.filter((x): x is string => typeof x === "string" && !!x.trim())
      : [];
  return {
    id: row.req_id || row.id,
    title: row.title,
    category: row.category?.trim() || "Other Positions",
    location: row.location,
    division: row.division,
    publishedDate: row.published_date,
    experience: row.experience,
    qualification: row.qualification,
    employmentType: row.employment_type,
    deadline: row.deadline,
    description: row.description,
    responsibilities: strings(row.responsibilities),
    skills: strings(row.skills),
    status: "open",
    ...(row.vacancies === null ? {} : { vacancies: row.vacancies }),
  };
}
