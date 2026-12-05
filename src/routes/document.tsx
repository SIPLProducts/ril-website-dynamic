import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { safeDocumentUrl } from "@/lib/investor-document";

export const Route = createFileRoute("/document")({
  validateSearch: z.object({ url: z.string().default(""), title: z.string().default("Investor Document") }),
  head: ({ match }) => {
    const title = `${match.search.title} | Ramky Infrastructure`;
    const description = "Published investor document from Ramky Infrastructure Limited.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  component: DocumentPage,
});

function DocumentPage() {
  const { url, title } = Route.useSearch();
  const source = safeDocumentUrl(url);
  if (!source) return <p role="alert" className="p-8 text-foreground">Document unavailable.</p>;
  return <iframe src={source} title={title} className="fixed inset-0 h-dvh w-full border-0 bg-surface" />;
}