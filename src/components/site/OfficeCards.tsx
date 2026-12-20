import { Mail, MapPin, Phone } from "lucide-react";
import type { PageListRow } from "@/lib/page-lists.functions";
import { officePhones } from "@/lib/contact-offices";

export function OfficeCards({ offices }: { offices: PageListRow[] }) {
  if (!offices.length) return <p className="rounded-sm border border-border bg-card p-6 text-muted-foreground">Office contact details will be available here soon.</p>;
  return <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
    {offices.map((office) => <article key={office.id} className="min-w-0 rounded-sm border border-border border-t-4 border-t-brand-green bg-card p-6 shadow-sm">
      <p className="eyebrow">{office["office_type"]}</p>
      <h2 className="mt-3 break-words text-xl font-semibold text-brand-blue">{office["title"]}</h2>
      {office["city"] && <p className="mt-1 text-sm text-muted-foreground">{office["city"]}</p>}
      <div className="mt-5 space-y-4 text-sm">
        <div className="flex gap-3"><MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-orange" /><address className="min-w-0 whitespace-pre-line break-words not-italic leading-relaxed">{office["address"]}</address></div>
        {officePhones(office["phone"] ?? "").map((phone) => <div key={phone.label} className="flex items-center gap-3"><Phone aria-hidden="true" className="size-4 shrink-0 text-brand-orange" /><a href={phone.href} className="min-w-0 break-words py-2 text-brand-blue underline-offset-4 hover:underline">{phone.label}</a></div>)}
        {office["email"] && <div className="flex items-center gap-3"><Mail aria-hidden="true" className="size-4 shrink-0 text-brand-orange" /><a href={`mailto:${office["email"]}`} className="min-w-0 break-all py-2 text-brand-blue underline-offset-4 hover:underline">{office["email"]}</a></div>}
        {office["fax"] && <p className="break-words">Fax: {office["fax"]}</p>}
        {office["details"] && <p className="whitespace-pre-line break-words border-t border-border pt-4 leading-relaxed text-muted-foreground">{office["details"]}</p>}
      </div>
    </article>)}
  </div>;
}