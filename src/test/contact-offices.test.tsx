import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { officePhones, officeValidation } from "@/lib/contact-offices";
import { OfficeCards } from "@/components/site/OfficeCards";
afterEach(cleanup);
describe("office contacts", () => {
  it("requires a real title and address to publish", () => {
    expect(officeValidation({ title: "Mumbai", address: " " }, true)).toBeTruthy();
    expect(officeValidation({ title: "", address: "Test address" }, true)).toBeTruthy();
    expect(officeValidation({ title: "Mumbai", address: "Test address" }, true)).toBeNull();
  });
  it("allows incomplete drafts", () => {
    expect(officeValidation({ title: "Mumbai", address: "" }, false)).toBeNull();
  });
  it("rejects invalid supplied email addresses", () => {
    expect(officeValidation({ email: "not-an-email" }, false)).toBeTruthy();
    expect(officeValidation({ email: "office@example.com" }, false)).toBeNull();
  });
  it("keeps multiple office telephone numbers separate", () => {
    expect(officePhones("+91 22 1234 5678\n+971 4 123 4567; +91 522 1234567")).toEqual([
      { label: "+91 22 1234 5678", href: "tel:+912212345678" },
      { label: "+971 4 123 4567", href: "tel:+97141234567" },
      { label: "+91 522 1234567", href: "tel:+915221234567" },
    ]);
  });
  it("displays supplied contact links without inventing missing details", () => {
    render(<OfficeCards offices={[{ id: "office", title: "Mumbai test office", address: "Test address", email: "office@example.com", phone: "+91 22 1234 5678", city: "Mumbai", office_type: "Registered Office" }]} />);
    expect(screen.getByRole("link", { name: "office@example.com" })).toHaveAttribute("href", "mailto:office@example.com");
    expect(screen.getByRole("link", { name: "+91 22 1234 5678" })).toHaveAttribute("href", "tel:+912212345678");
    expect(screen.queryByText(/Fax:/)).toBeNull();
  });
});
