import { AdjustableImage } from "@/components/site/AdjustableImage";
import { plainText } from "@/lib/strength-style";
import { Formatted } from "@/components/site/Formatted";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { pageListQuery } from "@/lib/page-lists.functions";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CareersBadgeLayout } from "@/components/site/CareersBadgeLayout";
import { CareersLayout } from "@/components/site/CareersLayout";
import { careersHead } from "@/lib/careers";
import cultureImageAsset from "@/assets/careers-people-culture.jpg.asset.json";
import projectImageAsset from "@/assets/careers-opportunities.jpg.asset.json";
const cultureImage = cultureImageAsset.url;
const projectImage = projectImageAsset.url;

const DEFAULT_CARDS = [
  { id: "life", eyebrow: "People & Culture", title: "Life at Ramky", text: "At Ramky, we build more than infrastructure. We build capabilities, careers and a culture of continuous learning.", href: "/life-at-ramky", image: cultureImage },
  { id: "positions", eyebrow: "Career Opportunities", title: "Open Positions", text: "Kick start your career with Ramky Team and explore limitless opportunities.", href: "/current-positions", image: projectImage },
];

export const Route = createFileRoute("/careers")({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(pageListQuery("careers_landing_cards")),
      context.queryClient.ensureQueryData(pageListQuery("careers_badges")),
    ]);
  },
  errorComponent: () => <CareersLayout title="People & Careers" landing><p>Unable to load Careers. Please refresh and try again.</p></CareersLayout>,
  notFoundComponent: () => <CareersLayout title="People & Careers" landing><p>Careers page not found.</p></CareersLayout>,
  head: () => careersHead("People & Careers", "Explore Life at Ramky and Open Positions at Ramky Infrastructure Limited."),
  component: CareersPage,
});

function CareersPage() {
  const { data } = useSuspenseQuery(pageListQuery("careers_landing_cards"));
  const { data: badges } = useSuspenseQuery(pageListQuery("careers_badges"));
  const cards = data?.length ? data.map((r) => ({ id: r.id, eyebrow: r["eyebrow"] ?? "", title: r["title"] ?? "", text: r["text"] ?? "", href: r["href"] || "/careers", image: r["image_url"] })) : DEFAULT_CARDS;
  return <CareersLayout title="People & Careers" landing compact>
    <CareersBadgeLayout badges={badges}>
    <div className="grid min-w-0 items-stretch gap-3 md:grid-cols-2">
      {cards.map((c) => (
        <article key={c.id} className="flex flex-col overflow-hidden rounded-sm border border-border bg-card">
          {c.image && <div className="relative h-28 overflow-hidden sm:h-32"><AdjustableImage src={c.image} alt={plainText(String(c.title ?? ""))} width={1536} height={864} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" /></div>}
          <div className="flex flex-1 flex-col items-start p-3 sm:p-4">
            {c.eyebrow && <p className="eyebrow"><Formatted text={c.eyebrow} /></p>}
            <h2 className="mt-1 text-lg font-semibold"><Formatted text={c.title} /></h2>
            <p className="mb-3 mt-2 text-sm leading-snug text-muted-foreground"><Formatted text={c.text} /></p>
            <Button asChild className="mt-auto min-h-11"><a href={c.href}><Formatted text={c.title} /><ArrowRight /></a></Button>
          </div>
        </article>
      ))}
    </div>
    </CareersBadgeLayout>
  </CareersLayout>;
}
