import { useId, useState } from "react";
import { ChevronDown, ClipboardCheck, Scale, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Formatted } from "@/components/site/Formatted";
import { isHtml, plainText } from "@/lib/strength-style";
import type { EsgGovernance } from "@/lib/esg-sections";

/** Presentation only: the same published rows, classification and independent disclosures. */
export function GovernanceHighlights({ governance: gov }: { governance: EsgGovernance }) {
  const committees = gov.items.filter((title) => /committee/i.test(plainText(title)));
  const ethics = gov.items.filter((title) => !/committee/i.test(plainText(title)));
  return (
    <div className="governance-showcase mt-9 grid min-w-0 gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] lg:gap-12" data-testid="governance-pillars">
      <div className="governance-board relative isolate flex min-w-0 flex-col overflow-hidden rounded-sm p-7 sm:p-10">
        <div className="relative flex items-center justify-between gap-4">
          <h3 className="font-display text-lg font-semibold">Board Leadership</h3>
          <Users className="size-7 shrink-0 text-brand-green" strokeWidth={1.5} aria-hidden="true" />
        </div>
        {gov.highlight.value && (
          <div className="relative flex flex-1 flex-col justify-center py-10 sm:py-14">
            <p className="governance-value break-words font-display font-bold tabular-nums">{gov.highlight.value}</p>
            <div className="mt-7 h-1 w-12 bg-brand-orange" aria-hidden="true" />
            <p className="mt-6 font-display text-xl font-semibold leading-snug">{gov.highlight.title}</p>
            <p className="mt-3 max-w-sm text-base leading-relaxed text-ink-foreground/80">{gov.highlight.label}</p>
          </div>
        )}
        <div className="relative h-px w-full bg-ink-foreground/20" aria-hidden="true" />
      </div>
      <div className="min-w-0 py-1">
        <div className="mb-6 flex items-center gap-4">
          <span className="governance-category-icon flex size-12 shrink-0 items-center justify-center text-brand-green"><Scale className="size-6" strokeWidth={1.6} aria-hidden="true" /></span>
          <h3 className="min-w-0 flex-1 font-display text-xl font-semibold leading-snug text-foreground sm:text-2xl">Committee Governance</h3>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-brand-green/25 font-display text-sm font-semibold text-foreground">{committees.length}</span>
        </div>
        <ul className="governance-disclosures divide-y divide-border">
          {committees.map((title) => <GovernanceDisclosure key={title} title={title} details={gov.details?.[title]} category="committee" />)}
        </ul>
        <div className="governance-ethics mt-9 border-t border-brand-orange/35 pt-7">
          <div className="mb-3 flex items-center gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center text-brand-orange"><ClipboardCheck className="size-7" strokeWidth={1.6} aria-hidden="true" /></span>
            <h3 className="font-display text-xl font-semibold text-foreground sm:text-2xl">Ethics &amp; Integrity</h3>
          </div>
          <ul className="divide-y divide-border">
            {ethics.map((title) => <GovernanceDisclosure key={title} title={title} details={gov.details?.[title]} category="ethics" />)}
          </ul>
        </div>
      </div>
    </div>
  );
}

function GovernanceDisclosure({ title, details, category }: { title: string; details?: string | undefined; category: "committee" | "ethics" }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const Icon = category === "committee" ? Scale : ClipboardCheck;
  const accent = category === "committee" ? "text-brand-green" : "text-brand-orange";
  const content = <><Icon className={`size-5 shrink-0 ${accent}`} strokeWidth={1.5} aria-hidden="true" /><span className="min-w-0 flex-1 font-display text-base font-semibold leading-relaxed"><Formatted text={title} /></span></>;
  if (!details) return <li className="flex items-center gap-4 px-3 py-5 text-foreground sm:px-4">{content}</li>;
  return (
    <li className="governance-disclosure" data-open={open}>
      <Button type="button" variant="ghost" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="governance-trigger h-auto w-full justify-start gap-4 whitespace-normal rounded-none px-3 py-5 text-left text-foreground sm:px-4">
        {content}
        <span className={`governance-expand flex size-8 shrink-0 items-center justify-center rounded-full border border-current/20 ${accent}`}><ChevronDown className={`size-4 transition-transform duration-300 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} aria-hidden="true" /></span>
      </Button>
      <div id={id} className="governance-detail-grid" inert={!open} aria-hidden={!open}>
        <div className="min-h-0 overflow-hidden">
          <div className="space-y-2 pb-6 pl-12 pr-4 text-sm leading-relaxed text-muted-foreground sm:pl-14">
            {isHtml(details) ? <Formatted as="div" text={details} /> : details.split(/\n+/).map((line, i) => {
              const match = line.match(/^([^:]{1,40}):\s*(.+)$/);
              return match ? <p key={i}><span className="font-semibold text-foreground">{match[1]}:</span> {match[2]}</p> : <p key={i}>{line}</p>;
            })}
          </div>
        </div>
      </div>
    </li>
  );
}