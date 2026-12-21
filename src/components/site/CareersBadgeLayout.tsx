import type { ReactNode } from "react";
import type { PageListRow } from "@/lib/page-lists.functions";
import { Formatted } from "@/components/site/Formatted";
import { plainText } from "@/lib/strength-style";

/** Rows come from the publication-filtered public reader; empty images never reserve a block. */
export function CareersBadgeLayout({ badges, children }: { badges: PageListRow[]; children: ReactNode }) {
  const visible = badges.filter((badge) => badge["image_url"]?.trim());
  if (!visible.length) return <>{children}</>;
  return (
    <section aria-label="Careers opportunities and employer recognition" className="grid grid-cols-1 items-stretch gap-4 rounded-lg border border-border bg-muted/20 p-4">
      <aside aria-label="Employer recognition" className="flex min-w-0 flex-col justify-center gap-4 rounded-lg bg-card p-4">
        {visible.map((badge, index) => (
          <figure key={badge.id} className="flex w-full flex-col items-center gap-4 text-center">
            <img src={badge["image_url"] ?? ""} alt={plainText(badge["alt_text"] || badge["title"] || "Employer badge")} width={640} height={640} fetchPriority={index === 0 ? "high" : "auto"} loading={index === 0 ? "eager" : "lazy"} className="h-32 w-full object-contain sm:h-36" />
            {(badge["title"] || badge["caption"]) && <figcaption>
              {badge["title"] && <h2 className="text-xl font-semibold text-brand-blue"><Formatted text={badge["title"]} /></h2>}
              {badge["caption"] && <p className="mt-2 text-sm leading-relaxed text-muted-foreground"><Formatted text={badge["caption"]} /></p>}
            </figcaption>}
          </figure>
        ))}
      </aside>
      {children}
    </section>
  );
}
