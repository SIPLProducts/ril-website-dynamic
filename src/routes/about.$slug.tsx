import { imageFrameStyle } from "@/lib/image-display";
import { useSiteSettings } from "@/lib/site-settings.functions";
import { AdjustableImage } from "@/components/site/AdjustableImage";
import { Formatted } from "@/components/site/Formatted";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, Building2, Globe2, Handshake, ShieldCheck, TrendingUp } from "lucide-react";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { ABOUT_SECTIONS, getAboutSection } from "@/lib/about-sections";
import { StrengthPillars } from "@/components/site/StrengthPillars";
import { ManagementSystems } from "@/components/site/ManagementSystems";
import { aboutDataQuery, type ClientItem } from "@/lib/about-data.functions";
import { useQuery } from "@tanstack/react-query";
import { pageListQuery } from "@/lib/page-lists.functions";

export const Route = createFileRoute("/about/$slug")({
  loader: async ({ params, context }) => {
    const section = getAboutSection(params.slug);
    if (!section) throw notFound();
    await Promise.all([
      context.queryClient.ensureQueryData(aboutDataQuery(section.slug)).catch(() => null),
      section.slug === "management-systems" ? context.queryClient.ensureQueryData(pageListQuery("management_system_items")).catch(() => null) : null,
      section.slug === "strength-strategies" ? context.queryClient.ensureQueryData(pageListQuery("strength_pillars")).catch(() => null) : null,
      section.slug === "strength-strategies" ? context.queryClient.ensureQueryData(pageListQuery("strength_items")).catch(() => null) : null,
    ]);
    return section;
  },
  errorComponent: ({ error }) => <div role="alert" className="p-10">{error instanceof Error ? error.message : String(error)}</div>,
  head: ({ loaderData }) => {
    const title = loaderData
      ? `${loaderData.title} | Ramky Infrastructure`
      : "About Ramky | Ramky Infrastructure";
    const description = loaderData?.description ?? "Learn more about Ramky Infrastructure.";

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: AboutSectionPage,
  notFoundComponent: AboutSectionNotFound,
});

const ICONS = {
  partners: Handshake,
  "management-systems": ShieldCheck,
  "strength-strategies": TrendingUp,
  clientele: Building2,
  "geographic-presence": Globe2,
};

function AboutSectionPage() {
  const section = Route.useLoaderData();
  const Icon = ICONS[section.slug];
  const { data: live } = useQuery(aboutDataQuery(section.slug));
  const c = live?.content;
  const eyebrow = c?.eyebrow || section.eyebrow;
  const title = c?.title || section.title;
  const subtitle = c?.subtitle || section.description;
  const statement = c?.statement || section.statement;
  const banner = c?.bannerImage ?? null;
  const sideImage = c?.image ?? null;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="ink-panel relative overflow-hidden pb-20 pt-36 lg:pb-28 lg:pt-44">
          {banner && (<><AdjustableImage src={banner} alt="" width={1920} height={1080} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" /><div className="absolute inset-0 bg-ink/75" aria-hidden="true" /></>)}
          <div className="absolute inset-y-0 right-0 w-1/3 border-l border-ink-foreground/10" aria-hidden="true" />
          <div className="relative mx-auto grid max-w-[1400px] gap-12 px-5 lg:grid-cols-[1fr_18rem] lg:items-end lg:px-10">
            <div className="max-w-4xl">
              <p className="eyebrow">{eyebrow}</p>
              <h1 className="page-title mt-5 text-ink-foreground">
                {title}
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-foreground/70 sm:text-xl">
                {subtitle}
              </p>
            </div>
            <div className="flex justify-start lg:justify-end">
              <Icon className="size-28 text-brand-orange" strokeWidth={1} aria-hidden="true" />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1400px] section-space px-5 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,0.75fr)] lg:gap-24">
            <div>
              <p className="eyebrow">About Ramky</p>
              <p className="mt-5 max-w-3xl font-display text-xl font-semibold leading-relaxed text-foreground sm:text-2xl">
                {statement}
              </p>
              {sideImage && <AdjustableImage src={sideImage} alt={title} loading="lazy" width={1200} height={800} className="mt-8 w-full max-w-3xl rounded-lg object-cover" />}
              <a
                href="/#about"
                className="mt-9 inline-flex items-center gap-2 font-display text-sm font-semibold uppercase text-brand-blue transition-colors hover:text-brand-orange"
              >
                <ArrowLeft className="size-4" /> Back to About Ramky
              </a>
            </div>

            <nav aria-label="More about Ramky" className="border-t border-border">
              <Link
                to="/history-milestones"
                className="group flex items-center justify-between gap-5 border-b border-border py-5"
                activeProps={{ className: "text-brand-blue" }}
              >
                <span className="flex items-center gap-4">
                  <span className="font-display text-xs font-bold text-muted-foreground">01</span>
                  <span className="font-display text-base font-semibold">History &amp; Milestones</span>
                </span>
                <ArrowUpRight className="size-4 shrink-0 text-brand-orange transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              {ABOUT_SECTIONS.map((item, index) => (
                <Link
                  key={item.slug}
                  {...(item.slug === "partners"
                    ? { to: "/about/partners/subsidiaries" as const }
                    : { to: "/about/$slug" as const, params: { slug: item.slug } })}
                  className="group flex items-center justify-between gap-5 border-b border-border py-5"
                  activeProps={{ className: "text-brand-blue" }}
                >
                  <span className="flex items-center gap-4">
                    <span className="font-display text-xs font-bold text-muted-foreground">
                      {String(index + 2).padStart(2, "0")}
                    </span>
                    <span className="font-display text-base font-semibold"><Formatted text={item.title} /></span>
                  </span>
                  <ArrowUpRight className="size-4 shrink-0 text-brand-orange transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              ))}
            </nav>
          </div>
        </section>
        {section.slug === "management-systems" && <ManagementSystems />}
        {section.slug === "strength-strategies" && <StrengthPillars extra={c?.extra ?? {}} />}
        {section.slug === "clientele" && (
          <section className="mx-auto max-w-[1400px] px-5 pb-16 lg:px-10 lg:pb-24">
            <h2 className="section-title mb-8">Our Clientele</h2>
            <ClientGrid items={live?.clients ?? []} />
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

function ClientGrid({ items }: { items: ClientItem[] }) {
  const imageDisplays = useSiteSettings().imageDisplays;
  if (!items.length) return <p className="text-muted-foreground">Client list coming soon.</p>;
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((o) => (
        <li key={o.id} className="flex flex-col overflow-hidden rounded-lg border border-border bg-card">
          <span style={o.image ? imageFrameStyle(o.image, imageDisplays) : undefined} className="flex h-32 items-center justify-center p-4">
            {o.image ? (
              <AdjustableImage src={o.image} alt={o.description || "Client logo"} loading="lazy" className="max-h-full max-w-full object-contain" />
            ) : (
              <Building2 className="size-10 text-muted-foreground/40" aria-hidden="true" />
            )}
          </span>
          <span className="min-h-[3.5rem] border-t border-border px-4 py-3 text-center font-display text-[0.95rem] font-medium leading-snug text-foreground">
            {o.description ? <Formatted text={o.description} /> : <span className="text-muted-foreground">Client</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

function AboutSectionNotFound() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto flex min-h-[70vh] max-w-[1400px] items-center px-5 pt-28 lg:px-10">
        <div>
          <p className="eyebrow">About Ramky</p>
          <h1 className="mt-4 text-4xl font-bold">Section not found</h1>
          <a href="/#about" className="mt-7 inline-flex items-center gap-2 font-display text-sm font-semibold text-brand-blue">
            <ArrowLeft className="size-4" /> Back to About Ramky
          </a>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}