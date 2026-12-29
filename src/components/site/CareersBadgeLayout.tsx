import type { ReactNode } from "react";
import type { PageListRow } from "@/lib/page-lists.functions";
import { Formatted } from "@/components/site/Formatted";
import { plainText } from "@/lib/strength-style";

/** Rows come from the publication-filtered public reader; empty images never reserve a block. */
export function CareersBadgeLayout({ badges, children }: { badges: PageListRow[]; children: ReactNode }) {
  const visible = badges.filter((badge) => badge["image_url"]?.trim());
  if (!visible.length) return <>{children}</>;
  return (
    <section aria-label="Careers opportunities and employer recognition" className="grid min-w-0 grid-cols-1 gap-5">
      <aside aria-label="Employer recognition" className="mx-auto flex max-w-full flex-wrap items-center justify-center gap-5 rounded-xl border border-border bg-card px-6 py-2 shadow-xs">
        {visible.map((badge, index) => (
          <figure key={badge.id} className="flex max-w-full flex-wrap items-center justify-center gap-4">
            <img src={badge["image_url"] ?? ""} alt={plainText(badge["alt_text"] || badge["title"] || "Employer badge")} width={640} height={640} fetchPriority={index === 0 ? "high" : "auto"} loading={index === 0 ? "eager" : "lazy"} className="h-24 w-auto max-w-40 object-contain" />
            {(badge["title"] || badge["caption"]) && <figcaption className="max-w-64 text-center sm:text-left">
              {badge["title"] && <h2 className="text-base font-semibold text-brand-blue"><Formatted text={badge["title"]} /></h2>}
              {badge["caption"] && <p className="mt-1 text-sm leading-relaxed text-muted-foreground"><Formatted text={badge["caption"]} /></p>}
            </figcaption>}
          </figure>
        ))}
      </aside>
      {children}
    </section>
  );
}
