import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";

export function CareersLayout({ title, children, landing = false, compact = false }: { title: string; children: ReactNode; landing?: boolean; compact?: boolean }) {
  return <div className="min-h-screen bg-background">
    <SiteHeader />
    <main className={compact || landing ? "pb-10 pt-24 lg:pt-[6.5rem]" : "pb-16 pt-28 lg:pt-32"}>
      <div className="mx-auto max-w-[1400px] px-5 lg:px-10">
        {!landing && <Link to="/careers" className={`${compact ? "mb-1" : "mb-7"} inline-flex items-center gap-2 text-sm text-brand-blue`}><ArrowLeft className="size-4" />Careers</Link>}
        <p className="eyebrow">{landing ? "People & Careers" : "Careers"}</p>
        <h1 className={landing ? "sr-only" : compact ? "mt-1 text-2xl font-bold leading-tight" : "page-title mt-4"}>{title}</h1>
        <nav aria-label="Careers navigation" className={`${compact || landing ? "mb-3 mt-2 pb-2" : "mb-6 mt-5 pb-2"} flex flex-wrap gap-x-7 gap-y-3 border-b border-border font-display text-sm`}>
          <Link to="/life-at-ramky" activeProps={{ className: "font-semibold text-brand-blue" }} inactiveProps={{ className: "text-muted-foreground" }}>Life at Ramky</Link>
          <Link to="/current-positions" activeProps={{ className: "font-semibold text-brand-blue" }} inactiveProps={{ className: "text-muted-foreground" }}>Open Positions</Link>
        </nav>
        {children}
      </div>
    </main>
    <SiteFooter />
  </div>;
}