/** Branded document tabs only embed safe web URLs or same-origin file paths. */
export function safeDocumentUrl(value: string): string | null {
  const url = value.trim();
  if (!url || /[\\\u0000-\u001f]/.test(url)) return null;
  if (url.startsWith("/") && !url.startsWith("//") && !url.startsWith("/document")) return url;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && !parsed.username && !parsed.password ? parsed.href : null;
  } catch {
    return null;
  }
}

export function brandedDocumentHref(url: string, title: string): string | null {
  const safe = safeDocumentUrl(url);
  return safe ? `/document?${new URLSearchParams({ url: safe, title }).toString()}` : null;
}