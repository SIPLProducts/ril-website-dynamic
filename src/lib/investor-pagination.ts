const DISCLOSURES_PER_PAGE = 10;

/** Slice only the Regulation 46 list, after its existing filtering and sorting. */
export function disclosurePage<T>(documents: T[], requestedPage: number) {
  const totalPages = Math.max(1, Math.ceil(documents.length / DISCLOSURES_PER_PAGE));
  const page = Math.min(totalPages, Math.max(1, Math.trunc(requestedPage) || 1));
  const offset = (page - 1) * DISCLOSURES_PER_PAGE;
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1)
    .filter((number) => number === 1 || number === totalPages || Math.abs(number - page) <= 1);
  return {
    page, totalPages, pages,
    documents: documents.slice(offset, offset + DISCLOSURES_PER_PAGE),
    start: documents.length ? offset + 1 : 0,
    end: Math.min(offset + DISCLOSURES_PER_PAGE, documents.length),
    total: documents.length,
  };
}