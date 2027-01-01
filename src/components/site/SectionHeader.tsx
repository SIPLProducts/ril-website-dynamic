import { useEffect, useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeaderDropdown } from "./HeaderDropdown";
import logo from "@/assets/ramky-logo-transparent.png.asset.json";
import { IR_CATEGORIES } from "@/lib/investor-relations";
import { ESG_SECTIONS } from "@/lib/esg-sections";
import { orderSustainability } from "@/lib/site-settings";
import { useSiteSettings } from "@/lib/site-settings.functions";

export function sectionForPath(path: string): "investors" | "sustainability" | null {
  if (/^\/investors\/?$/.test(path)) return "investors";
  if (/^\/sustainability\/?$/.test(path) || /^\/esg\/[^/]+\/?$/.test(path)) return "sustainability";
  return null;
}

/** Enter a section in a separate tab, but keep its internal navigation together. */
export function opensSectionTab(path: string, href: string): boolean {
  if (!href.startsWith("/") || href.startsWith("//")) return false;
  const destination = sectionForPath(href.split(/[?#]/)[0] ?? "");
  return destination !== null && destination !== sectionForPath(path);
}

export function SectionHeader({ section }: { section: "investors" | "sustainability" }) {
  const location = useLocation();
  const settings = useSiteSettings();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => { setOpen(false); setActive(null); }, [location.href]);
  const title = section === "investors" ? "Investor Relations" : "Sustainability";
  const items = section === "investors"
    ? IR_CATEGORIES.map((category) => ({
        id: category.slug, label: category.label, href: `/investors?cat=${category.slug}`,
        children: category.subTabs.map((tab) => ({ label: tab.label, href: `/investors?cat=${category.slug}&sub=${tab.slug}` })),
      }))
    : orderSustainability(ESG_SECTIONS, settings.sustainabilityNav).map((item) => ({
        id: item.slug, label: item.title, href: `/esg/${item.slug}`, children: [],
      }));
  const linkClass = "flex min-h-11 items-center text-base leading-relaxed font-semibold text-foreground/80 transition-colors hover:text-brand-blue";
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b bg-background shadow-sm">
      <div className="mx-auto flex max-w-[1600px] items-center gap-4 px-5 py-2 lg:px-8">
        <a href="/" aria-label="Ramky Infrastructure home" className="shrink-0">
          <img src={logo.url} alt="Ramky Infrastructure" width={140} height={132} className="h-14 w-auto object-contain" />
        </a>
        <a href={section === "investors" ? "/investors" : "/sustainability"} className="shrink-0 text-base font-bold text-brand-blue">{title}</a>
        <nav aria-label={`${title} main menu`} className="ml-auto hidden items-center gap-6 whitespace-nowrap xl:flex 2xl:gap-8">
          {items.map((item) => item.children.length ? (
            <HeaderDropdown key={item.id} id={item.id} label={item.label} active={active} onChange={setActive} style={{}} mega
              link={<a href={item.href} className={linkClass}>{item.label}</a>}>
              <div className="grid gap-2 sm:grid-cols-2">
                {item.children.map((child) => <a key={child.href} href={child.href} className={linkClass}>{child.label}</a>)}
              </div>
            </HeaderDropdown>
          ) : <a key={item.id} href={item.href} className={linkClass} aria-current={location.pathname === item.href ? "page" : undefined}>{item.label}</a>)}
        </nav>
        <a href="/" className="ml-4 hidden min-h-11 shrink-0 items-center text-sm font-semibold text-brand-blue xl:flex">Main website</a>
        <Button variant="ghost" size="icon" className="ml-auto xl:hidden" aria-label={open ? "Close section menu" : "Open section menu"} aria-expanded={open} aria-controls="section-navigation" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </Button>
      </div>
      {open && <nav id="section-navigation" aria-label={`${title} main menu`} className="max-h-[calc(100dvh-76px)] overflow-y-auto border-t px-5 pb-4 xl:hidden">
        {items.map((item) => <div key={item.id} className="border-b py-3">
          <a href={item.href} className={linkClass}>{item.label}</a>
          {item.children.map((child) => <a key={child.href} href={child.href} className="flex min-h-11 items-center py-1 pl-4 text-base leading-relaxed text-muted-foreground">{child.label}</a>)}
        </div>)}
        <a href="/" className={linkClass}>Main website</a>
      </nav>}
      <div className="h-[3px] bg-gradient-to-r from-brand-orange via-brand-green to-brand-blue" />
    </header>
  );
}