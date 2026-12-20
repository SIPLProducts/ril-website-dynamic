import { AdjustableImage } from "@/components/site/AdjustableImage";
import { useEffect, useRef, useState } from "react";
import { createFileRoute, useRouter, useHydrated } from "@tanstack/react-router";
import { ArrowRight, BriefcaseBusiness, MapPin, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { CareersApplication } from "@/components/site/CareersApplication";
import { CareersLayout } from "@/components/site/CareersLayout";
import { useSuspenseQuery } from "@tanstack/react-query";
import { careersHead, type Vacancy } from "@/lib/careers";
import { careersQuery, vacanciesQuery } from "@/lib/site-content.functions";
import { vacancySearch, type VacancyFilters } from "@/lib/career-vacancies";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/current-positions")({
  validateSearch: vacancySearch,
  head: () =>
    careersHead(
      "Open Positions",
      "Explore current recruitment opportunities and apply to Ramky Infrastructure Limited.",
    ),
  loaderDeps: ({ search }) => search,
  loader: async ({ context, deps }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(careersQuery()),
      context.queryClient.ensureQueryData(vacanciesQuery(deps)),
    ]);
  },
  pendingComponent: () => (
    <CareersLayout title="Open Positions" compact>
      <p role="status" className="py-8 text-muted-foreground">
        Loading open positions…
      </p>
    </CareersLayout>
  ),
  errorComponent: PositionsError,
  notFoundComponent: () => (
    <CareersLayout title="Open Positions" compact>
      <p>Positions page not found.</p>
    </CareersLayout>
  ),
  component: CurrentPositionsPage,
});

function PositionsError() {
  const router = useRouter();
  return (
    <CareersLayout title="Open Positions" compact>
      <p role="alert" className="mb-4 text-muted-foreground">
        We couldn’t load open positions. Please try again.
      </p>
      <Button onClick={() => router.invalidate()}>Try again</Button>
    </CareersLayout>
  );
}

function VacancySearchInput({
  query,
  onSearch,
}: {
  query: string;
  onSearch: (value: string) => Promise<void>;
}) {
  const [draft, setDraft] = useState(query);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pending = useRef(false);
  const latest = useRef(query);
  useEffect(() => {
    if (!pending.current) {
      setDraft(query);
      latest.current = query;
    }
  }, [query]);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <Input
      id="job-search"
      type="search"
      placeholder="Job title or requisition ID"
      className="h-11 bg-background pl-10 lg:h-9"
      value={draft}
      onChange={(event) => {
        const value = event.target.value;
        latest.current = value;
        pending.current = true;
        setDraft(value);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => {
          void onSearch(value).finally(() => {
            if (latest.current === value) pending.current = false;
          });
        }, 300);
      }}
    />
  );
}

function CurrentPositionsPage() {
  const [selected, setSelected] = useState<Vacancy | null>(null);
  const [application, setApplication] = useState<{ title: string; id: string } | null>(null);
  const [searchReset, setSearchReset] = useState(0);
  const filters = Route.useSearch();
  const hydrated = useHydrated();
  const navigate = Route.useNavigate();
  const { flyers, positionsIntro: POSITIONS_INTRO } = useSuspenseQuery(careersQuery()).data;
  const { data: results, isFetching } = useSuspenseQuery(vacanciesQuery(filters));
  const { vacancies, categories, businessUnits, locations, total, allTotal, page } = results;
  const update = (patch: VacancyFilters) =>
    navigate({
      search: (previous) => ({ ...previous, ...patch, page: 1 }),
      replace: true,
      resetScroll: false,
    });
  const clear = () => {
    setSearchReset((value) => value + 1);
    return navigate({ search: {}, replace: true, resetScroll: false });
  };
  const hasFilters = !!(filters.q || filters.category || filters.business || filters.location);
  const selectClass =
    "mt-1 h-11 w-full min-w-0 lg:h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return (
    <CareersLayout title="Open Positions" compact>
      {POSITIONS_INTRO.trim() && (
        <p className="max-w-5xl whitespace-pre-wrap text-base leading-relaxed text-muted-foreground">
          {POSITIONS_INTRO}
        </p>
      )}
      <section
        aria-label="Find your next opportunity"
        className="rounded-lg border border-border bg-muted/30 px-4 py-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-brand-blue">Find your next opportunity</h2>
          <Button
            variant="ghost"
            className="min-h-11 text-sm lg:h-8 lg:min-h-0 lg:text-xs"
            disabled={!hasFilters}
            onClick={clear}
          >
            <X className="size-4" />
            Clear Filters
          </Button>
        </div>
        <fieldset
          disabled={!hydrated}
          className="mt-1 grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-5"
        >
          <div className="min-w-0 lg:col-span-2">
            <label htmlFor="job-search" className="text-sm font-medium">
              Search positions
            </label>
            <div className="relative mt-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <VacancySearchInput
                key={searchReset}
                query={filters.q ?? ""}
                onSearch={(q) => update({ q })}
              />
            </div>
          </div>
          <div className="min-w-0">
            <label htmlFor="job-business" className="text-sm font-medium">
              Business Unit
            </label>
            <select
              id="job-business"
              className={selectClass}
              value={filters.business ?? ""}
              onChange={(e) => update({ business: e.target.value })}
            >
              <option value="">All business units</option>
              {businessUnits.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-0">
            <label htmlFor="job-location" className="text-sm font-medium">
              Location
            </label>
            <select
              id="job-location"
              className={selectClass}
              value={filters.location ?? ""}
              onChange={(e) => update({ location: e.target.value })}
            >
              <option value="">All locations</option>
              {locations.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-0">
            <label htmlFor="job-category" className="text-sm font-medium">
              Category
            </label>
            <select
              id="job-category"
              className={selectClass}
              value={filters.category ?? ""}
              onChange={(e) => update({ category: e.target.value })}
            >
              <option value="">All categories</option>
              {categories.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </fieldset>
      </section>
      {allTotal > 0 && (
        <nav aria-label="Vacancy categories" className="mt-2 flex flex-wrap gap-2">
          <Button
            className="min-h-11 max-w-full whitespace-normal lg:h-8 lg:min-h-0 lg:px-3 lg:text-xs"
            variant={!filters.category ? "default" : "outline"}
            aria-pressed={!filters.category}
            onClick={() => update({ category: "" })}
          >
            All Positions{" "}
            <span className="ml-1 rounded-full bg-muted px-2 py-0.5 text-xs text-foreground">
              {allTotal}
            </span>
          </Button>
          {categories.map((option) => (
            <Button
              key={option.value}
              className="min-h-11 max-w-full whitespace-normal text-left lg:h-8 lg:min-h-0 lg:px-3 lg:text-xs"
              variant={filters.category === option.value ? "default" : "outline"}
              aria-pressed={filters.category === option.value}
              onClick={() => update({ category: option.value })}
            >
              {option.label}
              <span className="ml-1 rounded-full bg-muted px-2 py-0.5 text-xs text-foreground">
                {option.count}
              </span>
            </Button>
          ))}
        </nav>
      )}
      <div className="mb-2 mt-2 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold">Available positions</h2>
        <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
          {hydrated && isFetching
            ? "Updating positions…"
            : `${total} ${total === 1 ? "position" : "positions"} found`}
        </p>
      </div>
      <div
        aria-label="Vacancy listings"
        aria-busy={hydrated && isFetching}
        className="grid auto-rows-fr gap-4 md:grid-cols-2"
      >
        {vacancies.map((job) => (
          <article
            key={job.id}
            aria-label={job.title}
            className="flex min-w-0 flex-col items-start rounded-lg border border-border bg-card p-4 transition-shadow lg:px-4 lg:py-3 hover:shadow-md"
          >
            <div className="flex w-full items-start justify-between gap-3">
              <BriefcaseBusiness className="size-5 shrink-0 text-brand-orange" aria-hidden="true" />
              <span className="min-w-0 rounded-sm bg-muted px-3 py-1 text-xs font-medium text-brand-blue">
                {job.category}
              </span>
            </div>
            <h3 className="mt-2 break-words text-base font-semibold leading-snug text-brand-blue">
              {job.title}
            </h3>
            <p className="mt-1 flex items-start gap-2 text-sm text-muted-foreground">
              <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              {job.location || "Location not specified"}
            </p>
            <dl className="mb-3 mt-2 grid w-full grid-cols-2 gap-3 break-words text-sm lg:grid-cols-[0.7fr_1fr_1.3fr]">
              <div>
                <dt className="text-muted-foreground">Job Req ID</dt>
                <dd className="mt-0.5 font-semibold">{job.id}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Posted Date</dt>
                <dd className="mt-1">{job.publishedDate || "Not specified"}</dd>
              </div>
              <div className="col-span-2 lg:col-span-1">
                <dt className="text-muted-foreground">Business Unit</dt>
                <dd className="mt-1">{job.division || "Not specified"}</dd>
              </div>
            </dl>
            <div className="mt-auto flex w-full flex-wrap gap-3 border-t border-border pt-3">
              <Button variant="outline" className="min-h-11 lg:h-9 lg:min-h-0" onClick={() => setSelected(job)}>
                View Details
                <ArrowRight />
              </Button>
              <Button
                className="min-h-11 lg:h-9 lg:min-h-0"
                onClick={() => setApplication({ title: job.title, id: job.id })}
              >
                Apply Now
              </Button>
            </div>
          </article>
        ))}
      </div>
      {total === 0 && (
        <div className="rounded-lg border border-dashed border-border bg-muted/20 px-6 py-10 text-center">
          <p className="font-semibold">
            {allTotal === 0
              ? "There are currently no open positions."
              : "No positions match your search."}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {allTotal === 0
              ? "Please check back for future opportunities."
              : "Try a different job title or clear your filters to see all positions."}
          </p>
          {hasFilters && (
            <Button variant="outline" className="mt-5 min-h-11" onClick={clear}>
              Clear Filters
            </Button>
          )}
        </div>
      )}
      {total > 12 && (
        <nav
          aria-label="Positions pagination"
          className="mt-6 flex flex-wrap items-center justify-between gap-3"
        >
          <p className="text-sm text-muted-foreground">
            Page {page} of {Math.ceil(total / 12)}
          </p>
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="min-h-11"
              disabled={page <= 1}
              onClick={() =>
                navigate({
                  search: (previous) => ({ ...previous, page: page - 1 }),
                  resetScroll: false,
                })
              }
            >
              Previous
            </Button>
            <Button
              variant="outline"
              className="min-h-11"
              disabled={page >= Math.ceil(total / 12)}
              onClick={() =>
                navigate({
                  search: (previous) => ({ ...previous, page: page + 1 }),
                  resetScroll: false,
                })
              }
            >
              Next
            </Button>
          </div>
        </nav>
      )}
      {flyers.length > 0 && (
        <section aria-label="Recruitment flyers" className="mt-10">
          <h2 className="mb-5 text-xl font-semibold">Recruitment flyers</h2>
          <p className="mb-5 text-sm text-muted-foreground">
            Additional opportunities — these flyers are shown separately from the vacancy filters.
          </p>
          <div className="grid gap-5 md:grid-cols-2">
            {flyers.map((flyer) => (
              <article key={flyer.id} className="rounded-sm border border-border bg-card p-6">
                <h2 className="text-xl font-semibold">{flyer.title}</h2>
                {flyer.imageUrl && (
                  <AdjustableImage
                    src={flyer.imageUrl}
                    alt={flyer.title}
                    className="mt-4 h-auto w-full object-contain"
                    loading="lazy"
                  />
                )}
                {flyer.url && (
                  <Button asChild variant="outline" className="mt-4">
                    <a href={flyer.url} target="_blank" rel="noopener noreferrer">
                      View full flyer
                      <ArrowRight />
                    </a>
                  </Button>
                )}
                <ul className="mt-4 space-y-3">
                  {flyer.roles.map((role) => (
                    <li key={role} className="flex flex-wrap items-center justify-between gap-3">
                      <span>{role}</span>
                      <Button onClick={() => setApplication({ title: role, id: "" })}>
                        Apply Now
                      </Button>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      )}
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto">
          <DialogTitle className="pr-5 text-xl leading-snug">{selected?.title}</DialogTitle>
          <DialogDescription>Job Req ID {selected?.id}</DialogDescription>
          {selected && (
            <>
              <dl className="grid gap-4 sm:grid-cols-2">
                {[
                  ["Location", selected.location],
                  ["Business Unit", selected.division],
                  ["Date", selected.publishedDate],
                  ["Experience", selected.experience],
                  ["Qualifications", selected.qualification],
                  ["Employment type", selected.employmentType],
                  ["Application deadline", selected.deadline],
                  ["Number of vacancies", selected.vacancies],
                ]
                  .filter(([, value]) => value !== undefined && value !== "")
                  .map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-sm text-muted-foreground">{label}</dt>
                      <dd className="mt-1 text-base">{value}</dd>
                    </div>
                  ))}
              </dl>
              {selected.description && (
                <div>
                  <h3 className="font-semibold">Job description</h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                    {selected.description}
                  </p>
                </div>
              )}
              {[
                { title: "Key responsibilities", items: selected.responsibilities },
                { title: "Required skills", items: selected.skills },
              ].map(({ title, items }) =>
                items?.length ? (
                  <div key={title}>
                    <h3 className="font-semibold">{title}</h3>
                    <ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                      {items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ) : null,
              )}
              <Button
                className="mt-4 justify-self-start"
                onClick={() => {
                  setApplication({ title: selected.title, id: selected.id });
                  setSelected(null);
                }}
              >
                Apply Now
                <ArrowRight />
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
      {application && (
        <CareersApplication
          key={`${application.id}-${application.title}`}
          position={application.title}
          reference={application.id}
          open
          onOpenChange={(open) => {
            if (!open) setApplication(null);
          }}
        />
      )}
    </CareersLayout>
  );
}
