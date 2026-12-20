/** An office may be saved as a draft, but needs a title and address to go live. */
export function officeValidation(row: Record<string, unknown>, published: boolean): string | null {
  if (published && (!String(row["title"] ?? "").trim() || !String(row["address"] ?? "").trim())) return "Enter an office title and address before publishing.";
  const email = String(row["email"] ?? "").trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Please enter a valid office email address.";
  return null;
}

/** Separate numbers with a new line or semicolon; preserve each number's label. */
export function officePhones(value: string) {
  return value.split(/[\n;]/).map((label) => label.trim()).filter(Boolean).map((label) => ({ label, href: `tel:${label.replace(/[^+\d]/g, "")}` })).filter((phone) => /\d/.test(phone.href));
}