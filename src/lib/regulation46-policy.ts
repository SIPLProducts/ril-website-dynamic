import { publishedFileUrl } from "@/lib/file-url";
import type { IrDocument } from "@/lib/investor-relations";

/** Match disclosure wording to the same policy, never to a merely related topic. */
const POLICY_TOPICS: [string, RegExp][] = [
  ["independent-director-terms", /terms.*appointment.*independent directors?/],
  ["code-of-conduct", /code of conduct.*(board|directors|senior management)/],
  ["whistle-blower", /whistle\s*blower|vigil mechanism/],
  ["non-executive-payments", /(?:criteria|payments|remuneration).*non executive directors?/],
  ["related-party-transactions", /related party transactions?/],
  ["material-subsidiaries", /material subsidiaries/],
  ["materiality-contacts", /key managerial personnel|contact details.*materiality/],
  ["materiality-events", /(?:materiality|material).*(?:events?|information)/],
  ["dividend-distribution", /dividend distribution/],
];

function policyTopic(title: string): string | null {
  const normalized = title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  return POLICY_TOPICS.find(([, pattern]) => pattern.test(normalized))?.[0]
    ?? (/\bpolic(?:y|ies)\b/.test(normalized) ? normalized : null);
}

/** Only actual PDF references qualify; page links and seeded sample files do not. */
function pdfReference(value: string): string | null {
  const reference = publishedFileUrl(value.trim());
  if (!reference) return null;
  try {
    const url = new URL(reference, "https://policy.local");
    if (!/^https?:$/.test(url.protocol) || !/\.pdf$/i.test(url.pathname)) return null;
    if (url.hostname === "www.w3.org" && url.pathname === "/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf") return null;
    if (reference.startsWith("/") && !reference.startsWith("//")) {
      return url.pathname.startsWith("/files/") ? reference : null;
    }
    if (url.pathname.startsWith("/files/") && /^(?:38\.31\.132\.10|10\.200\.1\.8|ril\.siplproducts\.com)$/i.test(url.hostname)) {
      return url.pathname + url.search + url.hash;
    }
    return reference;
  } catch {
    return null;
  }
}

export type Regulation46Policy =
  | { kind: "not-policy" }
  | { kind: "unavailable" }
  | { kind: "page"; url: string }
  | { kind: "pdf"; url: string };

/** Explicit Regulation 46 uploads win; otherwise reuse the latest published matching policy. */
export function resolveRegulation46Policy(document: IrDocument, policies: IrDocument[]): Regulation46Policy {
  const topic = policyTopic(document.title);
  if (!topic) return { kind: "not-policy" };
  const explicit = pdfReference(document.url);
  if (explicit) return { kind: "pdf", url: explicit };
  const matches = policies.filter((policy) => policy.published && policyTopic(policy.title) === topic)
    .sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
  for (const policy of matches) {
    const url = pdfReference(policy.url);
    if (url) return { kind: "pdf", url };
  }
  // Preserve the disclosure's configured same-site destination when no real PDF exists.
  const reference = document.url.trim();
  const absolute = reference.match(/^https?:\/\/(?:38\.31\.132\.10|10\.200\.1\.8|ril\.siplproducts\.com)(\/[^\s]*)?$/i);
  const page = absolute ? (absolute[1] || "/") : reference;
  if (page.startsWith("/") && !page.startsWith("//") && !page.startsWith("/files/") && !/[\\\s]/.test(page)) {
    return { kind: "page", url: page };
  }
  return { kind: "unavailable" };
}