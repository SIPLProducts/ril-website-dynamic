import { useEffect, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { HeaderDropdown } from "./HeaderDropdown";
import { SectionHeader, sectionForPath } from "./SectionHeader";
import { Button } from "@/components/ui/button";
import { ChevronDown, Menu, X } from "lucide-react";
import logoAsset from "@/assets/ramky-logo-transparent.png.asset.json";
import { ABOUT_SECTIONS } from "@/lib/about-sections";
import { ESG_SECTIONS } from "@/lib/esg-sections";
import { useSiteSettings } from "@/lib/site-settings.functions";
import { menuOrder, orderSustainability } from "@/lib/site-settings";
import { IR_CATEGORIES } from "@/lib/investor-relations";
const logo = logoAsset.url;

const NAV = [{ label: "Capabilities", href: "/#businesses" }];

const INVESTOR_LINKS = IR_CATEGORIES.map((c) => ({
  label: c.label,
  slug: c.slug,
  links:
    c.subTabs.length > 1
      ? c.subTabs.map((s) => ({ label: s.label, slug: s.slug }))
      : [{ label: `View ${c.label}`, slug: c.subTabs[0]?.slug ?? "" }],
}));

const investorHref = (cat: string, sub: string) => `/investors?cat=${cat}&sub=${sub}`;

export function SiteHeader() {
  const sustainabilityOnly = false;
  const settings = useSiteSettings();
  const o = (k: Parameters<typeof menuOrder>[1]) => menuOrder(settings.mainMenu, k);
  const esgSections = orderSustainability(ESG_SECTIONS, settings.sustainabilityNav);
  const [open, setOpen] = useState(false);
  const [investorsOpen, setInvestorsOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const location = useLocation();
  useEffect(() => {
    setOpen(false);
    setActiveDropdown(null);
  }, [location.href]);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const section = sectionForPath(location.pathname);
  if (section) return <SectionHeader section={section} />;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-background shadow-md" : "bg-background/90 backdrop-blur-sm"
      }`}
    >
      <div className="relative mx-auto flex max-w-[1400px] items-center gap-4 px-5 py-2 xl:px-10">
        <a
          href="/#top"
          inert={sustainabilityOnly}
          aria-disabled={sustainabilityOnly || undefined}
          className="flex shrink-0 items-center"
          aria-label="Ramky Infrastructure home"
        >
          <img
            src={logo}
            alt="Ramky Infrastructure — Towards sustainable growth"
            width={140}
            height={132}
            className={`w-auto object-contain transition-all duration-300 ${
              scrolled ? "h-14" : "h-16"
            }`}
          />
        </a>

        <nav className="ml-auto hidden items-center gap-1 lg:flex xl:gap-4">
          <HeaderDropdown
            id="about"
            label="About Ramky"
            active={activeDropdown}
            onChange={setActiveDropdown}
            style={o("about")}
            link={
              <a
                href="/#about"
                className="inline-flex items-center gap-1 font-display text-[0.82rem] font-semibold uppercase tracking-[0.09em] text-foreground/75 transition-colors hover:text-brand-blue"
              >
                About Ramky
              </a>
            }
          >
            <a
              href="/history-milestones"
              className="block py-2 text-sm text-muted-foreground transition-colors hover:text-brand-orange"
            >
              History &amp; Milestones
            </a>
            {ABOUT_SECTIONS.map((section) => (
              <div key={section.slug}>
                <a
                  href={
                    section.slug === "partners"
                      ? "/about/partners/subsidiaries"
                      : `/about/${section.slug}`
                  }
                  className="block py-2 text-sm text-muted-foreground transition-colors hover:text-brand-orange"
                >
                  {section.title}
                </a>
                {section.slug === "partners" && (
                  <a
                    href="/about/partners/subsidiaries"
                    className="block py-1.5 pl-4 text-sm text-muted-foreground transition-colors hover:text-brand-orange"
                  >
                    └ Subsidiaries
                  </a>
                )}
              </div>
            ))}
          </HeaderDropdown>
          <HeaderDropdown
            id="management"
            label="Management"
            active={activeDropdown}
            onChange={setActiveDropdown}
            style={o("management")}
            link={
              <a
                href="/#management"
                className="inline-flex items-center gap-1 font-display text-[0.82rem] font-semibold uppercase tracking-[0.09em] text-foreground/75 transition-colors hover:text-brand-blue"
              >
                Management
              </a>
            }
          >
            <a
              href="/#board-of-directors"
              className="block py-2 text-sm text-muted-foreground transition-colors hover:text-brand-orange"
            >
              Board Of Directors
            </a>
            <a
              href="/senior-management"
              className="block py-2 text-sm text-muted-foreground transition-colors hover:text-brand-orange"
            >
              Senior Management
            </a>
          </HeaderDropdown>
          {NAV.map((item) => (
            <a
              key={item.label}
              style={o("capabilities")}
              inert={sustainabilityOnly}
              aria-disabled={sustainabilityOnly || undefined}
              href={item.href}
              className="font-display text-[0.82rem] font-semibold uppercase tracking-[0.09em] text-foreground/75 transition-colors hover:text-brand-blue"
            >
              {item.label}
            </a>
          ))}
          <HeaderDropdown
            id="sustainability"
            label="Sustainability"
            active={activeDropdown}
            onChange={setActiveDropdown}
            style={o("sustainability")}
            link={
              <Link
                to="/sustainability"
                target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-display text-[0.82rem] font-semibold uppercase tracking-[0.09em] text-foreground/75 transition-colors hover:text-brand-blue"
              >
                Sustainability
              </Link>
            }
          >
            {esgSections.map((section) => (
              <Link
                key={section.slug}
                to="/esg/$slug"
                target="_blank" rel="noopener noreferrer"
                params={{ slug: section.slug }}
                className="block py-2 text-sm text-muted-foreground transition-colors hover:text-brand-orange"
              >
                {section.title}
              </Link>
            ))}
          </HeaderDropdown>
          <HeaderDropdown
            id="investors"
            label="Investors"
            active={activeDropdown}
            onChange={setActiveDropdown}
            style={o("investors")}
            mega
            link={
              <a
                href="/investors"
                target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-display text-[0.82rem] font-semibold uppercase tracking-[0.09em] text-foreground/75 transition-colors hover:text-brand-blue"
              >
                Investors
              </a>
            }
          >
            <div className="grid grid-cols-4 gap-6 p-2">
              {INVESTOR_LINKS.map((group) => (
                <div key={group.label}>
                  <p className="border-b-2 border-brand-orange pb-2 font-display text-xs font-bold uppercase text-brand-blue">
                    {group.label}
                  </p>
                  <div className="mt-3 space-y-2.5">
                    {group.links.map((link) => (
                      <a
                        key={link.slug}
                        href={investorHref(group.slug, link.slug)}
                        target="_blank" rel="noopener noreferrer"
                        className="block text-xs leading-snug text-muted-foreground transition-colors hover:text-brand-orange"
                      >
                        {link.label}
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </HeaderDropdown>
          <a
            href="/accolades"
            style={o("accolades")}
            inert={sustainabilityOnly}
            aria-disabled={sustainabilityOnly || undefined}
            className="font-display text-[0.82rem] font-semibold uppercase tracking-[0.09em] text-foreground/75 transition-colors hover:text-brand-blue"
          >
            Accolades
          </a>
          <HeaderDropdown
            id="careers"
            label="Careers"
            active={activeDropdown}
            onChange={setActiveDropdown}
            style={o("careers")}
            link={
              <Link
                to="/careers"
                className="inline-flex items-center gap-1 font-display text-[0.82rem] font-semibold uppercase tracking-[0.09em] text-foreground/75 transition-colors hover:text-brand-blue"
              >
                Careers
              </Link>
            }
          >
            <Link
              to="/current-positions"
              className="block py-2 text-sm text-muted-foreground transition-colors hover:text-brand-orange"
            >
              Open Positions
            </Link>
          </HeaderDropdown>
          <Link
            to="/contact"
            style={o("contact")}
            inert={sustainabilityOnly}
            aria-disabled={sustainabilityOnly || undefined}
            className="rounded-sm bg-brand-orange px-5 py-2.5 font-display text-[0.78rem] font-semibold uppercase tracking-[0.12em] text-accent-foreground transition-opacity hover:opacity-90"
          >
            Contact
          </Link>
        </nav>

        <Button
          variant="outline"
          size="icon"
          type="button"
          onClick={() => {
            setOpen((v) => !v);
            setActiveDropdown(null);
          }}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={open ? "Close menu" : "Open menu"}
          className="ml-auto inline-flex size-10 items-center justify-center rounded-sm border border-border text-foreground lg:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </Button>
      </div>

      {open && (
        <nav
          id="mobile-navigation"
          className="flex [&>*]:shrink-0 [&_a]:min-h-11 [&_a]:flex [&_a]:items-center max-h-[calc(100dvh-83px)] flex-col overflow-y-auto border-t border-border bg-background px-5 pb-5 lg:hidden"
        >
          {!sustainabilityOnly && (
            <div style={o("about")} className="border-b border-border bg-surface px-4 py-2">
              <p className="block py-2 font-display text-sm font-semibold uppercase tracking-[0.08em] text-foreground/80">
                About Ramky
              </p>
              <a
                href="/history-milestones"
                onClick={() => setOpen(false)}
                className="block py-2 text-sm text-muted-foreground"
              >
                History &amp; Milestones
              </a>
              {ABOUT_SECTIONS.map((section) => (
                <div key={section.slug}>
                  <a
                    href={
                      section.slug === "partners"
                        ? "/about/partners/subsidiaries"
                        : `/about/${section.slug}`
                    }
                    onClick={() => setOpen(false)}
                    className="block py-2 text-sm text-muted-foreground"
                  >
                    {section.title}
                  </a>
                  {section.slug === "partners" && (
                    <a
                      href="/about/partners/subsidiaries"
                      onClick={() => setOpen(false)}
                      className="block py-2 pl-4 text-sm text-muted-foreground"
                    >
                      Subsidiaries
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
          {!sustainabilityOnly &&
            NAV.map((item) => (
              <a
                key={item.label}
                style={o("capabilities")}
                href={item.href}
                onClick={() => setOpen(false)}
                className="block border-b border-border py-3 font-display text-sm font-semibold uppercase tracking-[0.08em] text-foreground/80"
              >
                {item.label}
              </a>
            ))}
          <div style={o("sustainability")} className="border-b border-border bg-surface px-4 py-2">
            <Link
              to="/sustainability"
              target="_blank" rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="block py-2 font-display text-sm font-semibold uppercase tracking-[0.08em] text-foreground/80"
            >
              Sustainability
            </Link>
            {esgSections.map((section) => (
              <Link
                key={section.slug}
                to="/esg/$slug"
                target="_blank" rel="noopener noreferrer"
                params={{ slug: section.slug }}
                onClick={() => setOpen(false)}
                className="block py-2 text-sm text-muted-foreground"
              >
                {section.title}
              </Link>
            ))}
          </div>
          {!sustainabilityOnly && (
            <>
              <div style={o("management")} className="border-b border-border bg-surface px-4 py-2">
                <a
                  href="/#management"
                  onClick={() => setOpen(false)}
                  className="block py-2 font-display text-sm font-semibold uppercase tracking-[0.08em] text-foreground/80"
                >
                  Management
                </a>
                <a
                  href="/#board-of-directors"
                  onClick={() => setOpen(false)}
                  className="block py-2 text-sm text-muted-foreground"
                >
                  Board Of Directors
                </a>
                <a
                  href="/senior-management"
                  onClick={() => setOpen(false)}
                  className="block py-2 text-sm text-muted-foreground"
                >
                  Senior Management
                </a>
              </div>
              <div style={o("investors")} className="flex items-center justify-between border-b border-border">
              <a href="/investors" target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} className="flex min-h-11 items-center font-display text-sm font-semibold uppercase tracking-[0.08em] text-foreground/80">Investors</a>
              <Button
                variant="ghost"
                type="button"
                aria-label="Investors submenu"
                onClick={() => setInvestorsOpen((value) => !value)}
                aria-expanded={investorsOpen}
                className="h-11 w-11 shrink-0"
              >
                <ChevronDown
                  className={`size-4 transition-transform ${investorsOpen ? "rotate-180" : ""}`}
                />
              </Button>
              </div>
              {investorsOpen && (
                <div style={o("investors")} className="border-b border-border bg-surface px-4 py-4">
                  {INVESTOR_LINKS.map((group) => (
                    <div key={group.label} className="mb-5 last:mb-0">
                      <p className="font-display text-xs font-bold uppercase text-brand-blue">
                        {group.label}
                      </p>
                      <div className="mt-2 grid gap-2">
                        {group.links.map((link) => (
                          <a
                            key={link.slug}
                            href={investorHref(group.slug, link.slug)}
                            target="_blank" rel="noopener noreferrer"
                            onClick={() => setOpen(false)}
                            className="text-sm text-muted-foreground"
                          >
                            {link.label}
                          </a>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <a
                href="/accolades"
                style={o("accolades")}
                onClick={() => setOpen(false)}
                className="block border-b border-border py-3 font-display text-sm font-semibold uppercase tracking-[0.08em] text-foreground/80"
              >
                Accolades
              </a>
              <div style={o("careers")} className="border-b border-border bg-surface px-4 py-2">
                <Link
                  to="/careers"
                  onClick={() => setOpen(false)}
                  className="block py-2 font-display text-sm font-semibold uppercase tracking-[0.08em] text-foreground/80"
                >
                  Careers
                </Link>
                <Link
                  to="/current-positions"
                  onClick={() => setOpen(false)}
                  className="block py-2 text-sm text-muted-foreground"
                >
                  Open Positions
                </Link>
              </div>
              <Link
                to="/contact"
                style={o("contact")}
                onClick={() => setOpen(false)}
                className="block border-b border-border py-3 font-display text-sm font-semibold uppercase tracking-[0.08em] text-foreground/80"
              >
                Contact
              </Link>
            </>
          )}
        </nav>
      )}
      <div className="h-[3px] w-full bg-gradient-to-r from-brand-orange via-brand-green to-brand-blue" />
    </header>
  );
}
