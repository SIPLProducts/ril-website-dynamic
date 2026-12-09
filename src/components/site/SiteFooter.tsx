import { imageFrameStyle } from "@/lib/image-display";
import { useSiteSettings } from "@/lib/site-settings.functions";
import { orderSustainability } from "@/lib/site-settings";
import { AdjustableImage } from "@/components/site/AdjustableImage";
import { Formatted } from "@/components/site/Formatted";
import { ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { ESG_SECTIONS } from "@/lib/esg-sections";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { footerQuery } from "@/lib/footer.functions";
import logoAsset from "@/assets/ramky-logo-transparent.png.asset.json";
import milesCityLogo from "@/assets/miles-city.png.asset.json";
import ramkyEstatesLogo from "@/assets/ramky-estates.svg.asset.json";
import recepsLogo from "@/assets/receps.png.asset.json";
import visakhaPharmacityLogo from "@/assets/visakha-pharmacity.jpg.asset.json";
const logo = logoAsset.url;

const FALLBACK_COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/#about" },
      { label: "History & Milestones", href: "/history-milestones" },
      { label: "Strength & Strategies", href: "/about/strength-strategies" },
      { label: "Management", href: "/#management" },
      { label: "Awards & Accreditations", href: "/accolades" },
      { label: "Media", href: "/media" },
      { label: "CSR", href: "/#csr" },
    ],
  },
  {
    title: "Businesses",
    links: [
      { label: "Capabilities", href: "/#businesses" },
      { label: "Clientele", href: "/about/clientele" },
      { label: "Partners", href: "/about/partners/subsidiaries" },
    ],
  },
  {
    title: "People & Careers",
    links: [
      { label: "Life at Ramky", href: "/life-at-ramky" },
      { label: "Current Positions", href: "/current-positions" },
    ],
  },
  {
    title: "Investors",
    links: [
      { label: "Financial Results", href: "/investors?cat=financials" },
      { label: "Corporate Governance", href: "/investors?cat=corporate-governance" },
      { label: "Shareholders Information", href: "/investors?cat=shareholders-information" },
      { label: "Stock Exchange Filings", href: "/investors?cat=stock-exchange-filings" },
    ],
  },
];

const FALLBACK_COMPANIES = [
  {
    name: "MILES City",
    href: "https://milescity.in",
    logo: milesCityLogo.url,
  },
  {
    name: "Ramky Estates",
    href: "https://www.ramkyestates.com/",
    logo: ramkyEstatesLogo.url,
  },
  {
    name: "Visakha Pharmacity Limited",
    href: "https://visakhapharmacity.com/",
    logo: visakhaPharmacityLogo.url,
  },
  {
    name: "RECEPS",
    href: "https://receps.org/",
    logo: recepsLogo.url,
  },
] as const;

export function SiteFooter({ sustainabilityOnly = false }: { sustainabilityOnly?: boolean }) {
  const siteSettings = useSiteSettings();
  const imageDisplays = siteSettings.imageDisplays;
  const esgSections = orderSustainability(ESG_SECTIONS, siteSettings.sustainabilityNav);
  const { data } = useQuery(footerQuery());
  const st = data?.settings;
  const autoscroll = st?.groupAutoscroll ?? true;
  const rail = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  useEffect(() => {
    const el = rail.current;
    if (!autoscroll || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => {
      if (paused.current || el.scrollWidth <= el.clientWidth + 4) return;
      const card = el.firstElementChild as HTMLElement | null;
      const step = (card?.offsetWidth ?? 200) + 12;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) el.scrollTo({ left: 0, behavior: "smooth" });
      else el.scrollBy({ left: step, behavior: "smooth" });
    }, 3000);
    return () => window.clearInterval(t);
  }, [autoscroll, data]);
  const COLUMNS = data ? data.columns : FALLBACK_COLUMNS.map((c) => ({ title: c.title, links: c.links.map((l) => ({ ...l, newTab: false })) }));
  const GROUP_COMPANIES = data ? data.companies.map((c) => ({ name: c.name, href: c.showLink ? c.url : null, logo: c.showLogo ? c.logo : null, showName: c.showName })) : FALLBACK_COMPANIES;
  const description = st?.description ?? "An integrated infrastructure developer delivering water, transportation, irrigation, environment and urban infrastructure across India and overseas.";
  const address = st?.address ?? "Ramky Grandiose, Sy. No. 136/2 & 4, Gachibowli, Hyderabad 500032, India";
  const phone = st?.phone ?? "+91 40 2301 5000";
  const email = st?.email ?? "info@ramkyinfrastructure.com";
  return (
    <footer id="contact" className="border-t-2 border-footer-accent bg-footer-background text-foreground">
      <div className="mx-auto max-w-[1400px] px-5 py-16 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[1fr_3fr]">
          <div>
            <img
              src={logo}
              alt="Ramky Infrastructure logo"
              width={150}
              height={142}
              loading="lazy"
              className="h-20 w-auto object-contain"
            />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {sustainabilityOnly ? "Environmental, social and governance commitments at Ramky Infrastructure." : description}
            </p>
            {!sustainabilityOnly && (
            <ul className="mt-6 space-y-3 text-sm text-foreground/80">
              {address && <li className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand-orange" />
                <span className="whitespace-pre-line">{address}</span>
              </li>}
              {phone && <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-brand-orange" />
                <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="hover:text-footer-accent">{phone}</a>
              </li>}
              {email && <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-brand-orange" />
                <a href={`mailto:${email}`} className="hover:text-footer-accent">{email}</a>
              </li>}
            </ul>
            )}
          </div>

          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {sustainabilityOnly ? (
              <div className="sm:col-span-2 lg:col-span-3 xl:col-span-5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-footer-accent">Sustainability</h3>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {esgSections.map((section) => (
                    <li key={section.slug}>
                      <Link to="/esg/$slug" params={{ slug: section.slug }} className="text-sm text-muted-foreground transition-colors hover:text-footer-accent"><Formatted text={section.title} /></Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : COLUMNS.map((col) => (
              <div key={col.title + col.links.length}>
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-footer-accent">
                  {col.title}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <a
                        href={l.href}
                        {...(l.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        onClick={l.href === "/#csr" ? () => {
                          if (window.location.pathname === "/" && window.location.hash === "#csr") {
                            window.dispatchEvent(new Event("ramky:open-csr"));
                          }
                        } : undefined}
                        className="text-sm text-muted-foreground transition-colors hover:text-footer-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {!sustainabilityOnly && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-footer-accent">
                  <Link to="/sustainability" className="hover:text-brand-orange">Sustainability</Link>
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {esgSections.map((section) => (
                    <li key={section.slug}>
                      <Link to="/esg/$slug" params={{ slug: section.slug }} className="text-sm text-muted-foreground transition-colors hover:text-footer-accent">{section.title}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {!sustainabilityOnly && <><hr className="footer-rule mt-14" aria-hidden="true" />
        <section className="pt-10" aria-labelledby="group-companies-heading">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">{st?.groupEyebrow ?? "Ramky Group"}</p>
              <h2 id="group-companies-heading" className="mt-2 text-xl font-semibold text-footer-accent">
                {st?.groupTitle ?? "Group Companies"}
              </h2>
            </div>
            <p className="hidden text-sm text-muted-foreground sm:block">{st?.groupSubtitle ?? "Visit our group companies"}</p>
          </div>

          <div ref={rail} onMouseEnter={() => (paused.current = true)} onMouseLeave={() => (paused.current = false)} onFocus={() => (paused.current = true)} onBlur={() => (paused.current = false)} onTouchStart={() => (paused.current = true)} onTouchEnd={() => window.setTimeout(() => (paused.current = false), 4000)} className={autoscroll ? "mt-6 flex gap-3 snap-x snap-mandatory overflow-x-auto pb-3 [&>*]:shrink-0 [&>*]:snap-start [&>*]:basis-[calc(50%-6px)] sm:[&>*]:basis-[calc(33.333%-8px)] lg:[&>*]:basis-[calc(25%-9px)]" : "mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"}>
            {GROUP_COMPANIES.map((company) => {
              const withName = "showName" in company && company.showName;
              const inner = company.logo ? <div className="flex h-full w-full flex-col items-center justify-center gap-1"><AdjustableImage src={company.logo} alt={`${company.name} logo`} loading="lazy" decoding="async" className={`${withName ? "max-h-28" : "h-full max-h-36"} min-h-0 w-auto max-w-full object-contain [image-rendering:-webkit-optimize-contrast]`} />{withName && <span className="text-center text-xs font-semibold text-foreground"><Formatted text={company.name} /></span>}</div> : <span className="text-center text-sm font-semibold text-foreground"><Formatted text={company.name} /></span>;
              const cls = "group relative flex h-40 items-center justify-center p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
              if (!company.href) return <div key={company.name} className={cls} style={imageFrameStyle(company.logo, imageDisplays)}>{inner}</div>;
              return (
              <a key={company.name} href={company.href} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${company.name} website (opens in a new tab)`} className={cls} style={imageFrameStyle(company.logo, imageDisplays)}>
                {inner}
                <ExternalLink aria-hidden="true" className="absolute right-2 top-2 size-3.5 text-muted-foreground transition-colors group-hover:text-footer-accent" />
              </a>
              );
            })}
          </div>
        </section>
        </>}

        <hr className="footer-rule mt-10" aria-hidden="true" />
        <div className="flex flex-col gap-3 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {st?.copyrightName ?? "Ramky Infrastructure Limited"}. All rights reserved.</p>
          <p className="uppercase tracking-[0.16em]">{st?.tagline ?? "Towards sustainable growth"}</p>
        </div>
      </div>
    </footer>
  );
}
