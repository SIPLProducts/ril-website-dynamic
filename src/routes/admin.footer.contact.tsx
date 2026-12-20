import { createFileRoute, redirect } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ExternalLink, MapPin, Save } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { getStaff } from "@/lib/admin-auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { HomeListEditor } from "@/components/admin/HomeListEditor";
import { FormSection } from "@/components/admin/AdminDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/admin/footer/contact")({
  ssr: false,
  beforeLoad: async () => {
    const staff = await getStaff();
    if (!staff) throw redirect({ to: "/admin/login" });
    return { staff };
  },
  head: () => ({ meta: [{ title: "Contact & About | Ramky Admin" }, { name: "description", content: "Manage company text and office details for Contact Us and the footer." }, { name: "robots", content: "noindex" }, { property: "og:title", content: "Contact & About | Ramky Admin" }, { property: "og:description", content: "Manage company text and office details for Contact Us and the footer." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Page,
});

const EMPTY = { description: "", address: "", phone: "", email: "", tagline: "", copyright_name: "" };

function Page() {
  const { staff } = Route.useRouteContext();
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["admin-footer-settings"], queryFn: async () => {
    const { data, error } = await supabase.from("footer_settings").select("*").eq("id", 1).maybeSingle();
    if (error) throw error;
    return data;
  } });
  const [f, setF] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (data) setF({ description: data.description, address: data.address, phone: data.phone, email: data.email, tagline: data.tagline, copyright_name: data.copyright_name }); }, [data]);

  async function save() {
    if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) { toast.error("Please enter a valid email address"); return; }
    setSaving(true);
    const clean = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v.trim()])) as typeof f;
    const { error } = await supabase.from("footer_settings").upsert({ id: 1, ...clean });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Saved — now live on the website footer");
    qc.invalidateQueries({ queryKey: ["admin-footer-settings"] });
    qc.invalidateQueries({ queryKey: ["footer"] });
  }
  const set = (k: keyof typeof EMPTY) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  return (
    <AdminShell staff={staff} active={{ kind: "module", module: "footer", section: "contact" }} crumbs={["Footer", "Contact & About"]}>
      <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold">Contact & About</h2>
            <p className="text-sm text-muted-foreground">Manage office locations for Contact Us and the footer, plus company text and the copyright line.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" asChild><a href="/#contact" target="_blank" rel="noreferrer"><ExternalLink className="size-4" /> View on website</a></Button>
            <Button onClick={save} disabled={saving} className="neu-btn-gradient border-0"><Save className="size-4" /> {saving ? "Saving…" : "Save"}</Button>
          </div>
        </div>
        <FormSection title="About text (under the logo)">
          <div><Label>Short company description</Label><Textarea rows={3} maxLength={400} value={f.description} onChange={set("description")} /></div>
        </FormSection>
        <FormSection title="Fallback contact details (used when no office is published)">
          <div><Label>Address</Label><Textarea rows={2} maxLength={300} value={f.address} onChange={set("address")} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><Label>Phone</Label><Input maxLength={40} value={f.phone} onChange={set("phone")} placeholder="+91 40 2301 5000" /></div>
            <div><Label>Email</Label><Input type="email" maxLength={120} value={f.email} onChange={set("email")} placeholder="info@…" /></div>
          </div>
        </FormSection>
        <FormSection title="Bottom line">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><Label>Company name in copyright</Label><Input maxLength={120} value={f.copyright_name} onChange={set("copyright_name")} /><p className="mt-1 text-xs text-muted-foreground">Shown as "© {new Date().getFullYear()} {f.copyright_name || "…"}. All rights reserved." — the year updates automatically.</p></div>
            <div><Label>Tagline (bottom right)</Label><Input maxLength={80} value={f.tagline} onChange={set("tagline")} /></div>
          </div>
        </FormSection>
      </section>
      <div className="mt-6">
        <div className="mb-4"><a href="/contact" target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-brand-blue underline">View Contact Us page</a></div>
    <HomeListEditor table="contact_offices" title="Office locations" itemName="Office" icon={MapPin} defaults={{ office_type: "Registered Office" }}
      help="Add your Head Office and Mumbai, Dubai and Lucknow offices, or any additional location. Enter the real contact details, reorder with arrows and use Live to show or hide a card. A title and address are required to publish. Published offices appear on Contact Us and above Quick Access in the footer. The contact fields above are used only when no office is published."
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
      </div>
    </AdminShell>
  );
}
