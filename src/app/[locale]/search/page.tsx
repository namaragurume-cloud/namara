import { Info, SearchX } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ClearFiltersButton, FilterDrawerButton, FilterFields, SortSelect } from "@/components/search/FilterPanel";
import { ResultsView, ViewToggle, type ResultItem } from "@/components/search/ResultsView";
import { SearchForm } from "@/components/search/SearchForm";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { activeRegion } from "@/data/regions";
import { getAllReviews, getArea, getAreas, getCuisine, getCuisines, getRestaurants } from "@/lib/data";
import { tx } from "@/lib/l10n";
import { activeFilterCount, filtersToParams, parseFilters, PARTY_MAX, search, suggestRelaxations } from "@/lib/search";
import { alternates } from "@/lib/site";

export async function generateMetadata({ params, searchParams }: PageProps<"/[locale]/search">): Promise<Metadata> {
  const { locale: l } = await params;
  const locale = l as Locale;
  const f = parseFilters(await searchParams);
  const t = await getTranslations({ locale, namespace: "search" });
  const title = f.party ? t("titleWithParty", { count: f.party }) : t("title");
  return { title, alternates: alternates("/search", locale), robots: { index: false, follow: true } };
}

export default async function SearchPage({ params, searchParams }: PageProps<"/[locale]/search">) {
  const { locale: l } = await params;
  const locale = l as Locale;
  setRequestLocale(locale);
  const raw = await searchParams;
  const filters = parseFilters(raw);
  const view = raw.view === "map" ? "map" : "list";
  const t = await getTranslations({ locale, namespace: "search" });

  const all = getRestaurants();
  const reviews = getAllReviews();
  const results = search(all, reviews, filters);
  const areas = getAreas();
  const cuisines = getCuisines();
  const items: ResultItem[] = results.map(({ restaurant, rating }) => ({
    restaurant,
    rating,
    labels: {
      areaName: tx(getArea(restaurant.areaId)!.name, locale),
      cuisineNames: restaurant.cuisineIds.map((id) => tx(getCuisine(id)!.name, locale)),
    },
  }));
  const relaxations = results.length === 0 ? suggestRelaxations(all, reviews, filters) : [];
  const area = filters.area ? getArea(filters.area) : undefined;
  const cuisine = filters.cuisine ? getCuisine(filters.cuisine) : undefined;
  const activeCount = activeFilterCount(filters);

  const heading = [
    filters.party ? (filters.party >= PARTY_MAX ? t("partyPlus") : t("people", { count: filters.party })) : null,
    area ? tx(area.name, locale) : null,
    cuisine ? tx(cuisine.name, locale) : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="container-page pb-10 pt-6">
      <Breadcrumbs items={[{ label: t("title") }]} locale={locale} />
      <div className="mt-4">
        <SearchForm
          key={JSON.stringify([filters.party, filters.area, filters.cuisine, filters.budget])}
          variant="bar"
          areas={areas}
          cuisines={cuisines}
          initial={filters}
          keep={{ ...filters, party: undefined, area: undefined, cuisine: undefined, budget: undefined }}
        />
      </div>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{filters.party ? t("titleWithParty", { count: filters.party }) : t("title")}</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {heading ? `${heading} — ` : ""}
            <strong className="text-ink">{t("resultCount", { count: results.length })}</strong>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className={view === "list" ? "lg:hidden" : undefined}>
            <FilterDrawerButton activeCount={activeCount} resultCount={results.length} />
          </div>
          <SortSelect />
          <ViewToggle view={view} />
        </div>
      </div>

      <p className="mt-4 flex items-start gap-2 rounded-2xl bg-white px-4 py-3 text-[13px] leading-relaxed text-ink-soft ring-1 ring-black/5">
        <Info size={16} className="mt-0.5 shrink-0 text-forest" aria-hidden />
        <span>
          {t("groupDisclaimer")} {t("sortNote")}
        </span>
      </p>

      <div className={view === "list" ? "mt-6 grid gap-8 lg:grid-cols-[16rem_1fr]" : "mt-6"}>
        {view === "list" ? (
          <aside className="hidden lg:block" aria-label={t("filters")}>
            <div className="sticky top-24 rounded-3xl bg-white p-5 ring-1 ring-black/5">
              <div className="mb-4 flex items-center justify-between">
                <p className="font-bold">{t("filters")}</p>
                {activeCount > 0 ? <ClearFiltersButton /> : null}
              </div>
              <FilterFields />
            </div>
          </aside>
        ) : null}
        <section aria-live="polite">
          {results.length > 0 ? (
            <ResultsView items={items} party={filters.party} view={view} center={area?.center ?? activeRegion.center} />
          ) : (
            <div className="rounded-3xl bg-white px-6 py-12 text-center ring-1 ring-black/5">
              <SearchX size={40} className="mx-auto text-ink-soft" aria-hidden />
              <h2 className="mt-4 text-xl font-bold">{t("noResults")}</h2>
              {relaxations.length > 0 ? (
                <>
                  <p className="mt-2 text-sm text-ink-soft">{t("noResultsLead")}</p>
                  <ul className="mx-auto mt-6 grid max-w-xl gap-2 text-left">
                    {relaxations.map((r) => {
                      const qs = filtersToParams(r.filters).toString();
                      return (
                        <li key={r.key}>
                          <Link href={`/search${qs ? `?${qs}` : ""}`} className="flex items-center justify-between rounded-2xl border border-line px-4 py-3 text-[15px] font-semibold hover:border-forest">
                            <span>{r.key === "party-lower" ? t("relax.party-lower", { count: r.filters.party ?? 0 }) : t(`relax.${r.key}`)}</span>
                            <span className="text-sm text-forest">{t("relaxCount", { count: r.count })}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </>
              ) : (
                <Link href="/search" className="mt-6 inline-block text-sm font-semibold text-forest underline">
                  {t("clear")}
                </Link>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
