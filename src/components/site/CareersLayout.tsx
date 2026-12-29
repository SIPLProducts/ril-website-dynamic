import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";

export function CareersLayout({ title, children, landing = false, compact = false, headingAside }: { title: string; children: ReactNode; landing?: boolean; compact?: boolean; headingAside?: ReactNode }) {
  return <div className="min-h-screen bg-background">
    <SiteHeader />
    <main className={compact || landing ? "pb-10 pt-24 lg:pt-[6.5rem]" : "pb-16 pt-28 lg:pt-32"}>
      <div className={`mx-auto ${landing ? "max-w-[1100px]" : "max-w-[1400px]"} px-5 lg:px-10`}>
        {!landing && <Link to="/careers" className={`${compact ? "mb-1" : "mb-7"} inline-flex items-center gap-2 text-sm text-brand-blue`}><ArrowLeft className="size-4" />Careers</Link>}
        {!landing && <p className="eyebrow">Careers</p>}
        <div className={landing ? "mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 border-b border-border pb-3" : undefined}>
        <h1 className={landing ? "text-2xl font-bold leading-tight text-brand-blue sm:text-3xl" : compact ? "mt-1 text-2xl font-bold leading-tight" : "page-title mt-4"}>{title}</h1>
        {landing && headingAside && <div className="col-start-2 row-span-2 row-start-1 max-w-32 sm:max-w-sm">{headingAside}</div>}
        <nav aria-label="Careers navigation" className={`${landing ? "col-start-1 mt-3 self-start" : compact ? "mb-3 mt-2 border-b border-border pb-2" : "mb-6 mt-5 border-b border-border pb-2"} flex flex-wrap gap-x-7 gap-y-2 font-display text-sm`}>
          <Link to="/life-at-ramky" activeProps={{ className: "font-semibold text-brand-blue" }} inactiveProps={{ className: "text-muted-foreground" }}>Life at Ramky</Link>
          <Link to="/current-positions" activeProps={{ className: "font-semibold text-brand-blue" }} inactiveProps={{ className: "text-muted-foreground" }}>Open Positions</Link>
        </nav>
        </div>
        {children}
      </div>
    </main>
    <SiteFooter />
  </div>;
}