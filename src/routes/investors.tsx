import { Formatted } from "@/components/site/Formatted";
import { isHtml } from "@/lib/strength-style";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, ExternalLink, Eye, FileText, Search, X } from "lucide-react";
import { z } from "zod";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Scale, UserRound } from "lucide-react";
import { resolveIn, rollingFyLabels, withDocuments, type IrContact, type IrDocument, type IrSubTab } from "@/lib/investor-relations";
import { irDataQuery } from "@/lib/ir-data.functions";
import { publishedFileUrl } from "@/lib/file-url";
import { brandedDocumentHref } from "@/lib/investor-document";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { resolveRegulation46Policy } from "@/lib/regulation46-policy";
import { disclosurePage } from "@/lib/investor-pagination";
import { Pagination, PaginationContent, PaginationItem, PaginationEllipsis } from "@/components/ui/pagination";

const TITLE = "Investor Relations | Ramky Infrastructure";
const DESC = "Quarterly results, annual reports, general meetings, MOA & AOA, Regulation 46 disclosures and investor contacts of Ramky Infrastructure Limited.";

export const Route = createFileRoute("/investors")({
  validateSearch: z.object({ cat: z.string().optional(), sub: z.string().optional(), meet: z.string().optional() }),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(irDataQuery),
  component: InvestorsPage,
  errorComponent: ({ error }) => <div role="alert" className="p-10 text-center text-sm">Investor documents could not be loaded: {error instanceof Error ? error.message : String(error)}</div>,
  notFoundComponent: () => <div className="p-10 text-center text-sm">Not found.</div>,
});

const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
const selectCls = "h-10 w-full rounded-sm border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-brand-blue/30";
const menuSelectCls = "mt-2 h-11 w-full rounded-sm border border-border bg-background px-3 text-base text-foreground focus:outline-none focus:ring-2 focus:ring-brand-blue/30";

function InvestorsPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(irDataQuery);
  const IR_CATEGORIES = useMemo(() => withDocuments(data.docs), [data.docs]);
  const { category, subTab, leaf } = resolveIn(IR_CATEGORIES, search.cat, search.sub, search.meet);
  const policies = IR_CATEGORIES.find((c) => c.slug === "corporate-governance")?.subTabs.find((s) => s.slug === "policies")?.documents ?? [];
  const [viewing, setViewing] = useState<IrDocument | null>(null);
  const go = (cat: string, sub?: string, meet?: string) => navigate({ search: { cat, sub, meet }, resetScroll: false });

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="bg-surface pb-20 pt-32">
        <div className="mx-auto max-w-[1200px] px-5 lg:px-10">
          <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground">
            <Link to="/" className="hover:text-brand-blue">Home</Link> / Investor Relations / {category.label}
            {category.subTabs.length > 1 && <> / <span className="text-foreground">{subTab.label}</span></>}
            {subTab.children && <> / <span className="text-foreground">{leaf.label}</span></>}
          </nav>
          <h1 className="page-title mt-3">Investor Relations</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{category.summary}</p>

          {/* Mobile: two selects */}
          <div className="mt-8 grid gap-4 sm:hidden">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Category
              <select className={menuSelectCls} value={category.slug} onChange={(e) => go(e.target.value)}>
                {IR_CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
              </select>
            </label>
            {category.subTabs.length > 1 && (
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Sub-category
                <select className={menuSelectCls} value={subTab.slug} onChange={(e) => go(category.slug, e.target.value)}>
                  {category.subTabs.map((s) => <option key={s.slug} value={s.slug}>{s.label}</option>)}
                </select>
              </label>
            )}
            {subTab.children && (
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Meeting type
                <select className={menuSelectCls} value={leaf.slug} onChange={(e) => go(category.slug, subTab.slug, e.target.value)}>
                  {subTab.children.map((s) => <option key={s.slug} value={s.slug}>{s.label}</option>)}
                </select>
              </label>
            )}
          </div>

          {/* Tablet/desktop: main tabs + contextual sub-tabs */}
          <div className="mt-8 hidden sm:block">
            <div role="tablist" className="grid grid-cols-2 gap-x-4 gap-y-2 border-b border-border lg:flex lg:flex-wrap lg:gap-x-6">
              {IR_CATEGORIES.map((c) => {
                const active = c.slug === category.slug;
                return (
                  <button key={c.slug} role="tab" aria-selected={active} onClick={() => go(c.slug)}
                    className={`min-w-0 border-b-2 px-4 py-3 font-display text-base leading-relaxed font-semibold transition-colors ${active ? "border-brand-orange text-brand-blue" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
                    {c.label}
                  </button>
                );
              })}
            </div>
            {category.subTabs.length > 1 && (
              <div role="tablist" className="mt-5 flex flex-wrap gap-3">
                {category.subTabs.map((s) => {
                  const active = s.slug === subTab.slug;
                  return (
                    <button key={s.slug} role="tab" aria-selected={active} onClick={() => go(category.slug, s.slug)}
                      className={`min-h-11 rounded-full border px-5 py-2 text-base leading-relaxed transition-colors ${active ? "border-brand-blue bg-brand-blue text-primary-foreground" : "border-border bg-background text-foreground/80 hover:border-brand-blue"}`}>
                      {s.label}
                    </button>
                  );
                })}
              </div>
            )}
            {subTab.children && (
              <div role="tablist" aria-label={subTab.label} className="mt-4 flex flex-wrap items-center gap-3 border-l-2 border-brand-orange pl-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{subTab.label}:</span>
                {subTab.children.map((s) => {
                  const active = s.slug === leaf.slug;
                  return (
                    <button key={s.slug} role="tab" aria-selected={active} onClick={() => go(category.slug, subTab.slug, s.slug)}
                      className={`min-h-11 rounded-sm px-4 py-2 text-base leading-relaxed transition-colors ${active ? "bg-brand-orange/10 font-semibold text-brand-orange" : "text-foreground/75 hover:text-brand-blue"}`}>
                      {s.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <section className="mt-8" key={`${category.slug}-${subTab.slug}-${leaf.slug}`}>
            {leaf.layout === "contacts" ? <Contacts contacts={data.contacts} /> : leaf.layout === "repository" ? <Repository tab={leaf} onView={setViewing} policies={policies} current={{ cat: category.slug, sub: leaf.slug }} /> : <YearWise tab={leaf} onView={setViewing} />}
          </section>
                  </div>
      </main>
      <SiteFooter />
      {viewing && <Viewer doc={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}

function uniq(list: (string | undefined)[]) {
  return [...new Set(list.filter(Boolean) as string[])];
}

function YearWise({ tab, onView }: { tab: IrSubTab; onView: (d: IrDocument) => void }) {
  const docs = tab.documents.filter((d) => d.published);
  const years = rollingFyLabels();
  const types = uniq(docs.map((d) => d.type)).sort();
  const quarterly = tab.layout === "quarterly" || docs.some((d) => d.quarter);
  const [year, setYear] = useState("");
  const [quarter, setQuarter] = useState("");
  const [type, setType] = useState("");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(years.find((y) => docs.some((d) => d.year === y)) ?? null);

  const filtered = docs.filter((d) => (!year || d.year === year) && (!quarter || d.quarter === quarter) && (!type || d.type === type) && (!q || d.title.toLowerCase().includes(q.toLowerCase())));
  const shownYears = years.filter((y) => filtered.some((d) => d.year === y));
  const filtering = !!(year || quarter || type || q);

  return (
    <div>
      <div className={`grid gap-3 rounded-sm border border-border bg-background p-4 sm:grid-cols-2 ${quarterly ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
        <select className={selectCls} value={year} onChange={(e) => setYear(e.target.value)} aria-label="Year">
          <option value="">All years</option>
          {years.map((y) => <option key={y}>{y}</option>)}
        </select>
        {quarterly && (
          <select className={selectCls} value={quarter} onChange={(e) => setQuarter(e.target.value)} aria-label="Quarter">
            <option value="">All quarters</option>
            {["Q1", "Q2", "Q3", "Q4"].map((x) => <option key={x}>{x}</option>)}
          </select>
        )}
        <select className={selectCls} value={type} onChange={(e) => setType(e.target.value)} aria-label="Document type">
          <option value="">All document types</option>
          {types.map((t) => <option key={t}>{t}</option>)}
        </select>
        <SearchBox value={q} onChange={setQ} />
      </div>

      {shownYears.length === 0 ? <Empty /> : (
        <>
        {filtering ? null : <p className="mt-4 text-xs text-muted-foreground">Showing {shownYears.length} of 9 financial years with documents ({years[years.length - 1]} to {years[0]}).</p>}
        <div className="mt-5 space-y-3">
          {shownYears.map((y) => {
            const isOpen = filtering || open === y;
            const items = filtered.filter((d) => d.year === y);
            return (
              <div key={y} className="overflow-hidden rounded-sm border border-border bg-background">
                <button onClick={() => setOpen(open === y ? null : y)} aria-expanded={isOpen}
                  className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-surface">
                  <span className="font-display text-base font-semibold text-brand-blue">{y}</span>
                  <span className="flex items-center gap-3 text-xs text-muted-foreground">{items.length} documents<ChevronDown className={`size-4 transition-transform ${isOpen ? "rotate-180" : ""}`} /></span>
                </button>
                {isOpen && (
                  <div className="border-t border-border">
                    {quarterly
                      ? ["Q1", "Q2", "Q3", "Q4"].map((qt) => {
                          const qd = items.filter((d) => d.quarter === qt);
                          if (!qd.length) return null;
                          return (
                            <div key={qt}>
                              <p className="bg-surface px-5 py-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">{qt}</p>
                              <DocList docs={qd} onView={onView} quarterlyResults={tab.slug === "quarterly-results"} />
                            </div>
                          );
                        })
                      : <DocList docs={items} onView={onView} />}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        </>
      )}
    </div>
  );
}

function Repository({ tab, onView, policies, current }: { tab: IrSubTab; onView: (d: IrDocument) => void; policies: IrDocument[]; current: { cat: string; sub: string } }) {
  const docs = tab.documents.filter((d) => d.published);
  const categories = uniq(docs.map((d) => d.category));
  const years = uniq(docs.map((d) => d.date.slice(0, 4))).sort().reverse();
  const [cat, setCat] = useState("");
  const [year, setYear] = useState("");
  const [q, setQ] = useState("");
  const filtered = useMemo(
    () => docs.filter((d) => (!cat || d.category === cat) && (!year || d.date.startsWith(year)) && (!q || `${d.title} ${d.description ?? ""}`.toLowerCase().includes(q.toLowerCase()))).sort((a, b) => b.date.localeCompare(a.date)),
    [docs, cat, year, q],
  );
  const showFilters = docs.length > 4;
  const [page, setPage] = useState(1);
  const regulation46 = tab.slug === "regulation-46";
  const pagination = disclosurePage(filtered, page);
  return (
    <div>
      {showFilters && (
        <div className="mb-5 grid gap-3 rounded-sm border border-border bg-background p-4 sm:grid-cols-3">
          <select className={selectCls} value={year} onChange={(e) => { setYear(e.target.value); setPage(1); }} aria-label="Year">
            <option value="">All years</option>
            {years.map((y) => <option key={y}>{y}</option>)}
          </select>
          {categories.length > 0 && (
            <select className={selectCls} value={cat} onChange={(e) => { setCat(e.target.value); setPage(1); }} aria-label="Disclosure category">
              <option value="">All categories</option>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          )}
          <SearchBox value={q} onChange={(value) => { setQ(value); setPage(1); }} />
        </div>
      )}
      {filtered.length === 0 ? <Empty /> : (
        <div className="overflow-hidden rounded-sm border border-border bg-background"><DocList docs={regulation46 ? pagination.documents : filtered} onView={onView} detailed familiarization={tab.slug === "familiarization-program"} regulation46={regulation46} policies={policies} current={current} /></div>
      )}
      {regulation46 && filtered.length > 0 && (
        <div className="mt-5 flex flex-col items-center gap-3">
          <p role="status" className="text-xs text-muted-foreground">Showing {pagination.start}–{pagination.end} of {pagination.total} disclosures</p>
          {pagination.totalPages > 1 && (
            <Pagination aria-label="Regulation 46 pages">
              <PaginationContent className="flex-wrap justify-center">
                <PaginationItem>
                  <Button type="button" variant="outline" size="icon" aria-label="Previous page" disabled={pagination.page === 1} onClick={() => setPage(pagination.page - 1)}><ChevronLeft className="size-4" /></Button>
                </PaginationItem>
                {pagination.pages.map((number, index) => (
                  <PaginationItem key={number} className="flex items-center gap-1">
                    {index > 0 && number - (pagination.pages[index - 1] ?? number) > 1 && <PaginationEllipsis />}
                    <Button type="button" variant={number === pagination.page ? "default" : "ghost"} size="icon" aria-label={`Page ${number}`} aria-current={number === pagination.page ? "page" : undefined} onClick={() => setPage(number)}>{number}</Button>
                  </PaginationItem>
                ))}
                <PaginationItem>
                  <Button type="button" variant="outline" size="icon" aria-label="Next page" disabled={pagination.page === pagination.totalPages} onClick={() => setPage(pagination.page + 1)}><ChevronRight className="size-4" /></Button>
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </div>
      )}
    </div>
  );
}

function DocList({ docs, onView, detailed, familiarization = false, regulation46 = false, quarterlyResults = false, policies = [], current }: { docs: IrDocument[]; onView: (d: IrDocument) => void; detailed?: boolean; familiarization?: boolean; regulation46?: boolean; quarterlyResults?: boolean; policies?: IrDocument[]; current?: { cat: string; sub: string } }) {
  return (
    <ul className="divide-y divide-border">
      {docs.map((d) => (
        <li key={d.id} className={`flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center ${/composition of board committees/i.test(d.title) ? "" : "transition-colors hover:bg-surface/60"}`}>
          {!/composition of board committees/i.test(d.title) && <FileText className="hidden size-8 shrink-0 text-brand-orange sm:block" strokeWidth={1.5} />}
          <div className="min-w-0 flex-1">
            {/composition of board committees/i.test(d.title) ? (
              <Accordion type="single" collapsible aria-label="Committee composition" className="w-full min-w-0">
                <AccordionItem value={d.id} className="border-0">
                  <AccordionTrigger className="gap-3 py-0 text-base font-medium text-foreground hover:no-underline hover:text-brand-blue focus-visible:ring-2 focus-visible:ring-ring">
                    <span className="min-w-0 break-words">{d.title}</span>
                  </AccordionTrigger>
                  <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span>{d.category ?? d.type}</span>
                    <span>{fmt(d.date)}</span>
                  </p>
                  <AccordionContent className="pb-0 pt-3">
                    {detailed && d.description && <p className="text-sm text-muted-foreground">{d.description}</p>}
                    <BoardCommittees onView={onView} base={d} />
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            ) : <>
            <p className="font-medium text-foreground">{d.title}</p>
            <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
              <span>{d.category ?? d.type}</span>
              {d.quarter && <span>{d.quarter} · {d.year}</span>}
              {d.version && <span>Version {d.version}</span>}
              <span>{fmt(d.date)}</span>
            </p>
            {detailed && d.description && (familiarization ? <Formatted as="div" text={d.description} className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-muted-foreground" /> : <p className="mt-1 text-sm text-muted-foreground">{d.description}</p>)}
            </>}
          </div>
          <div className="flex shrink-0 gap-2 sm:self-start">
            {!/composition of board committees/i.test(d.title) && (() => {
              if (quarterlyResults) {
                const href = brandedDocumentHref(d.url, d.title);
                return href ? (
                  <Button asChild size="sm" className="rounded-sm bg-brand-blue text-primary-foreground hover:bg-brand-blue/90">
                    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Open ${d.title}`}>Open <ArrowRight className="size-3.5" /></a>
                  </Button>
                ) : <span className="text-xs text-muted-foreground">Document unavailable</span>;
              }
              if (regulation46) {
                const policy = resolveRegulation46Policy(d, policies);
                if (policy.kind === "pdf") return (
                  <Button asChild variant="outline" size="sm" className="rounded-sm border-brand-blue text-brand-blue hover:bg-brand-blue hover:text-primary-foreground">
                    <a href={brandedDocumentHref(policy.url, d.title) ?? policy.url} target="_blank" rel="noopener noreferrer" aria-label={`View ${d.title}`}><Eye className="size-3.5" /> View</a>
                  </Button>
                );
                if (policy.kind === "page") return (
                  <Button asChild size="sm" className="rounded-sm bg-brand-blue text-primary-foreground hover:bg-brand-blue/90">
                    <a href={policy.url} aria-label={`Open ${d.title}`}>Open <ArrowRight className="size-3.5" /></a>
                  </Button>
                );
                if (policy.kind === "unavailable") return <span className="text-xs font-semibold text-muted-foreground">PDF unavailable</span>;
              }
              if (/^board composition$/i.test(d.title.trim())) return (
                <a href="/#board-of-directors" className="inline-flex items-center gap-1.5 rounded-sm bg-brand-blue px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90">
                  Open <ArrowRight className="size-3.5" />
                </a>
              );
              if (!d.url || /^na$/i.test(d.url.trim())) return d.url ? <span className="text-xs font-semibold text-muted-foreground">Not applicable</span> : null;
              const internal = internalPath(d.url);
              if (internal) return (
                <a href={documentOpenTarget(internal) ? brandedDocumentHref(internal, d.title) ?? internal : internal} target={documentOpenTarget(internal)} rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-sm bg-brand-blue px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90">
                  Open <ArrowRight className="size-3.5" />
                </a>
              );
              const t = familiarization ? null : crossPageTarget(d.title, current);
              return t ? (
                <Link to="/investors" search={{ cat: t[0], sub: t[1] }} className="inline-flex items-center gap-1.5 rounded-sm bg-brand-blue px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90">
                  Open <ArrowRight className="size-3.5" />
                </Link>
              ) : (
                <button onClick={() => onView(d)} className="inline-flex items-center gap-1.5 rounded-sm border border-brand-blue px-3 py-1.5 text-xs font-semibold text-brand-blue hover:bg-brand-blue hover:text-primary-foreground">
                  <Eye className="size-3.5" /> View
                </button>
              );
            })()}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Cards whose topic has its own Investor Relations sub-page open that page instead of a file. */
const LINKS: [RegExp, string, string][] = [
  [/shareholding pattern/i, "stock-exchange-filings", "shareholding-pattern"],
  [/credit rating/i, "shareholders-information", "credit-rating"],
  [/investor grievance|contact details/i, "shareholders-information", "investor-contacts"],
  [/analyst|institutional investor|earnings call/i, "shareholders-information", "investor-calls"],
  [/familiari[sz]ation/i, "corporate-governance", "board-and-committees"],
  [/details of business/i, "financials", "quarterly-results"],
];
/** Admin-entered page links such as "/#businesses" or "/investors?cat=…" open on this site's own address. */
export function documentOpenTarget(url: string): "_blank" | undefined {
  return /\.pdf(?:[?#]|$)/i.test(url.trim()) || /^\/(?:__l5e\/assets-v1|files)\//i.test(url.trim()) ? "_blank" : undefined;
}

function internalPath(url: string) {
  const u = url.trim();
  if (u.startsWith("/") && !u.startsWith("//") && !u.startsWith("/files/")) return u;
  const m = u.match(/^https?:\/\/(?:38\.31\.132\.10|10\.200\.1\.8|ril\.siplproducts\.com)(\/[^\s]*)?$/i);
  return m ? (m[1] || "/") : null;
}
function linkTarget(title: string) {
  const m = LINKS.find(([re]) => re.test(title));
  return m ? [m[1], m[2]] as const : null;
}

/** A card already sitting on the page its rule points at would render a dead button, so open the document instead. */
export function crossPageTarget(title: string, current?: { cat: string; sub: string }) {
  const t = linkTarget(title);
  if (!t || !current) return t;
  return t[0] === current.cat && t[1] === current.sub ? null : t;
}

function SearchBox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder="Search documents" aria-label="Search documents" className={`${selectCls} pl-9`} />
    </div>
  );
}

function Empty() {
  return <div className="mt-5 rounded-sm border border-dashed border-border bg-background px-6 py-12 text-center text-sm text-muted-foreground">No documents available for this period.</div>;
}

function Contacts({ contacts: IR_CONTACTS }: { contacts: IrContact[] }) {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {IR_CONTACTS.map((c) => (
        <div key={c.heading} className="rounded-sm border border-border bg-background p-6">
          <h2 className="border-b-2 border-brand-orange pb-3 font-display text-base font-semibold text-brand-blue">{c.heading}</h2>
          <dl className="mt-4 space-y-3 text-sm">
            {c.lines.map((l, i) => (
              <div key={i}>
                {l.label && <dt className="text-xs uppercase tracking-wider text-muted-foreground">{l.label}</dt>}
                <dd className="text-foreground">{l.href ? <a href={l.href} className="text-brand-blue hover:underline">{l.value}</a> : l.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}

function Viewer({ doc, onClose }: { doc: IrDocument; onClose: () => void }) {
  return (
    <div role="dialog" aria-modal="true" aria-label={doc.title} className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/60 p-3 sm:p-8" onClick={onClose}>
      <div className="flex h-full w-full max-w-5xl flex-col overflow-hidden rounded-sm bg-background shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <FileText className="size-5 shrink-0 text-brand-orange" />
          <p className="min-w-0 flex-1 truncate text-sm font-semibold">{doc.title}</p>
          <a href={brandedDocumentHref(doc.url, doc.title) ?? doc.url} target="_blank" rel="noreferrer" className="hidden items-center gap-1 text-xs text-brand-blue hover:underline sm:inline-flex"><ExternalLink className="size-3.5" /> New tab</a>
          <button onClick={onClose} aria-label="Close viewer" className="rounded-sm p-1 hover:bg-surface"><X className="size-5" /></button>
        </div>
        <iframe src={doc.url} title={doc.title} className="flex-1 bg-surface" />
      </div>
    </div>
  );
}

function BoardCommittees({ onView, base }: { onView: (d: IrDocument) => void; base: IrDocument }) {
  const { data = [] } = useQuery({ queryKey: ["board-committees"], queryFn: async () => {
    const { data } = await supabase.from("esg_items").select("id,title,body,url").eq("page_slug", "board-committees").eq("kind", "governance_item").eq("published", true).order("sort_order");
    return data ?? [];
  } });
  if (!data.length) return null;
  return <Accordion type="single" collapsible aria-label="Board committees" className="mt-5 w-full min-w-0">{data.map((c) => <CommitteeCard key={c.id} id={c.id} title={c.title} details={c.body} url={publishedFileUrl(c.url)} onView={(url) => onView({ ...base, id: c.id, title: c.title.replace(/<[^>]*>/g, ""), url })} />)}</Accordion>;
}

function CommitteeCard({ id, title, details, url, onView }: { id: string; title: string; details: string; url: string | null; onView: (url: string) => void }) {
  const lines = details.split(/\n+/).filter((l) => l.trim());
  return (
    <AccordionItem value={id} className="min-w-0 border-border last:border-b-0">
      <AccordionTrigger className="gap-3 py-3 text-foreground hover:no-underline hover:text-brand-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/30">
        <span className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-orange/10 text-brand-orange" aria-hidden="true">
            <Scale className="size-4" strokeWidth={1.8} />
          </span>
          <span className="min-w-0 break-words text-sm font-medium leading-snug sm:text-base">{title.replace(/<[^>]*>/g, "")}</span>
        </span>
      </AccordionTrigger>
      <AccordionContent className="pb-5 pt-1 motion-reduce:transition-none">
      {isHtml(details) ? <Formatted as="div" text={details} className="break-words text-sm leading-relaxed text-foreground" /> : lines.length === 0 ? (url ? null : <p className="text-sm italic text-muted-foreground">Committee details will be updated soon.</p>) : (
        <ul className="grid gap-3 md:grid-cols-2 sm:gap-4">
          {lines.map((line, i) => {
            const m = line.match(/^([^:]{1,40}):\s*(.+)$/);
            return (
              <li key={i} className="flex min-w-0 items-center gap-3 rounded-lg border border-border bg-background p-4">
                <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
                  <UserRound className="size-5" strokeWidth={1.8} />
                </span>
                <div className="min-w-0 flex-1 border-l-[3px] border-brand-orange pl-3 sm:pl-4">
                  {m && <p className="text-xs leading-relaxed text-muted-foreground">{m[1]}</p>}
                  <p className="break-words text-sm font-medium leading-snug text-foreground sm:text-base">{m ? m[2] : line}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {url && <Button type="button" variant="outline" size="sm" onClick={() => onView(url)} className="mt-5 border-brand-blue text-brand-blue"><Eye className="size-3.5" /> View document</Button>}
      </AccordionContent>
    </AccordionItem>
  );
}
