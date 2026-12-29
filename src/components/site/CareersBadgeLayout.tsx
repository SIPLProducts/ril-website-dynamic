import type { ReactNode } from "react";
import type { PageListRow } from "@/lib/page-lists.functions";
import { Formatted } from "@/components/site/Formatted";
import { plainText } from "@/lib/strength-style";

/** Rows come from the publication-filtered public reader; empty images never reserve a block. */
export function CareersBadgeLayout({ badges, children }: { badges: PageListRow[]; children: ReactNode }) {
  return <section aria-label="Careers opportunities and employer recognition" className="grid min-w-0 grid-cols-1 gap-5"><CareersBadges badges={badges} />{children}</section>;
}

export function CareersBadges({ badges }: { badges: PageListRow[] }) {
  const visible = badges.filter((badge) => badge["image_url"]?.trim());
  if (!visible.length) return null;
  return (
      <aside aria-label="Employer recognition" className="flex max-w-full flex-wrap items-center justify-end gap-3">
        {visible.map((badge, index) => (
          <figure key={badge.id} className="flex max-w-full items-center gap-3 rounded-lg border border-border bg-card p-2 shadow-xs">
            <img src={badge["image_url"] ?? ""} alt={plainText(badge["alt_text"] || badge["title"] || "Employer badge")} width={640} height={640} fetchPriority={index === 0 ? "high" : "auto"} loading={index === 0 ? "eager" : "lazy"} className="h-28 w-auto max-w-28 object-contain sm:h-36 sm:max-w-36" />
            {(badge["title"] || badge["caption"]) && <figcaption className="max-w-48 text-left">
              {badge["title"] && <h2 className="text-base font-semibold text-brand-blue"><Formatted text={badge["title"]} /></h2>}
              {badge["caption"] && <p className="mt-1 text-sm leading-relaxed text-muted-foreground"><Formatted text={badge["caption"]} /></p>}
            </figcaption>}
          </figure>
        ))}
      </aside>
  );
}
