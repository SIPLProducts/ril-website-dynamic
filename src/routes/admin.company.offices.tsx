import { createFileRoute, redirect } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { getStaff } from "@/lib/admin-auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { HomeListEditor } from "@/components/admin/HomeListEditor";

export const Route = createFileRoute("/admin/company/offices")({
  ssr: false,
  beforeLoad: async () => {
    const staff = await getStaff();
    if (!staff) throw redirect({ to: "/admin/login" });
    return { staff };
  },
  head: () => ({ meta: [{ title: "Office Contacts | Ramky Admin" }, { name: "description", content: "Manage office details for Ramky Contact Us." }, { name: "robots", content: "noindex" }, { property: "og:title", content: "Office Contacts | Ramky Admin" }, { property: "og:description", content: "Manage office details for Ramky Contact Us." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Page,
});

function Page() {
  const { staff } = Route.useRouteContext();
  return <AdminShell staff={staff} active={{ kind: "module", module: "company", section: "offices" }} crumbs={["Company", "Office Contacts"]}>
    <div className="mb-4"><a href="/contact" target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-brand-blue underline">View Contact Us page</a></div>
    <HomeListEditor table="contact_offices" title="Office Contacts" itemName="Office" icon={MapPin} defaults={{ office_type: "Registered Office" }}
      help="Add your Head Office and Mumbai, Dubai and Lucknow offices, or any additional location. Enter the real contact details, reorder with arrows and use Live to show or hide a card. A title and address are required to publish. Footer contact details remain independent."
      fields={[
        { key: "title", label: "Office title", plain: true, max: 160 },
        { key: "city", label: "City / location", plain: true, max: 120 },
        { key: "office_type", label: "Office type", options: [{ value: "Head Office", label: "Head Office" }, { value: "Registered Office", label: "Registered Office" }, { value: "Regional Office", label: "Regional Office" }, { value: "Overseas Office", label: "Overseas Office" }] },
        { key: "address", label: "Address", long: true, plain: true, max: 1500 },
        { key: "phone", label: "Phone numbers (one per line)", long: true, plain: true, max: 300 },
        { key: "email", label: "Email address", plain: true, max: 200 },
        { key: "fax", label: "Fax (optional)", plain: true, max: 100 },
        { key: "details", label: "Additional details (optional)", long: true, plain: true, max: 1000 },
      ]} />
  </AdminShell>;
}