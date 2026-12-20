import { Mail, MapPin, Phone } from "lucide-react";
import type { PageListRow } from "@/lib/page-lists.functions";
import { officePhones } from "@/lib/contact-offices";

export function OfficeCards({ offices }: { offices: PageListRow[] }) {
  if (!offices.length) return <p className="rounded-sm border border-border bg-card p-6 text-muted-foreground">Office contact details will be available here soon.</p>;
  return <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
    {offices.map((office) => <article key={office.id} className="min-w-0">
      <h2 className="break-words text-lg font-semibold text-brand-blue">{office["title"]}</h2>
      <div className="mt-6 space-y-3 text-sm text-foreground/80">
        <div className="flex gap-3"><MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-orange" /><address className="min-w-0 whitespace-pre-line break-words not-italic leading-relaxed">{office["address"]}</address></div>
        {officePhones(office["phone"] ?? "").map((phone) => <div key={phone.label} className="flex items-center gap-3"><Phone aria-hidden="true" className="size-4 shrink-0 text-brand-orange" /><a href={phone.href} className="min-w-0 break-words hover:text-footer-accent">{phone.label}</a></div>)}
        {office["email"] && <div className="flex items-center gap-3"><Mail aria-hidden="true" className="size-4 shrink-0 text-brand-orange" /><a href={`mailto:${office["email"]}`} className="min-w-0 break-all hover:text-footer-accent">{office["email"]}</a></div>}
      </div>
    </article>)}
  </div>;
}