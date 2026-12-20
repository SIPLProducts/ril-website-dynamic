import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { pageListQuery } from "@/lib/page-lists.functions";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { OfficeCards } from "@/components/site/OfficeCards";

const description = "Contact Ramky Infrastructure Limited. Find office addresses, phone numbers and email contacts.";
export const Route = createFileRoute("/contact")({
  loader: async ({ context }) => { await context.queryClient.ensureQueryData(pageListQuery("contact_offices")); },
  head: () => ({ meta: [{ title: "Contact Us | Ramky Infrastructure" }, { name: "description", content: description }, { property: "og:title", content: "Contact Us | Ramky Infrastructure" }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  errorComponent: () => <ContactLayout><p>Unable to load office details. Please refresh and try again.</p></ContactLayout>,
  notFoundComponent: () => <ContactLayout><p>Contact page not found.</p></ContactLayout>,
  component: Page,
});

function ContactLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-screen bg-background"><SiteHeader /><main className="pb-16 pt-28 lg:pt-32"><div className="mx-auto max-w-[1400px] px-5 lg:px-10"><p className="eyebrow">Ramky Infrastructure</p><h1 className="mb-8 mt-3 text-3xl font-bold text-brand-blue sm:text-4xl">Contact Us</h1>{children}</div></main><SiteFooter /></div>;
}
function Page() {
  const { data } = useSuspenseQuery(pageListQuery("contact_offices"));
  return <ContactLayout><OfficeCards offices={data} /></ContactLayout>;
}