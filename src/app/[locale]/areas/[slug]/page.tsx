import { ArrowRight, Check } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Media } from "@/components/media/Media";
import { RestaurantCard } from "@/components/restaurant/RestaurantCard";
import { StoreMap } from "@/components/search/StoreMap";
import { buttonClass } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionHeader } from "@/components/ui/Section";
import { TranslationNote } from "@/components/ui/TranslationNote";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { cardProps, mapPoints } from "@/lib/cards";
import { getArea, getAreas, getArticles, getCuisine, getRestaurants } from "@/lib/data";
import { pick, tx } from "@/lib/l10n";
import { alternates } from "@/lib/site";

export function generateStaticParams() {
  return getAreas().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/areas/[slug]">): Promise<Metadata> {
  const { locale: l, slug } = await params;
  const locale = l as Locale;
  const a = getArea(slug);
  if (!a) return {};
  return { title: tx(a.name, locale), description: tx(a.summary, locale), alternates: alternates(`/areas/${slug}`, locale) };
}

export default async function AreaPage({ params }: PageProps<"/[locale]/areas/[slug]">) {
  const { locale: l, slug } = await params;
  const locale = l as Locale;
  setRequestLocale(locale);
  const a = getArea(slug);
  if (!a) notFound();
  const t = await getTranslations({ locale, namespace: "area" });
  const tc = await getTranslations({ locale, namespace: "card" });
  const list = getRestaurants().filter((r) => r.areaId === a.id);
  const groupPicks = list.filter((r) => (r.group.maxGroup ?? 0) >= 10);
  const ids = new Set(list.map((r) => r.id));
  const related = getArticles().filter((x) => x.restaurantIds.some((id) => ids.has(id))).slice(0, 3);
  const summary = pick(a.summary, locale);
  const { points, slugs } = mapPoints(list, (r) => (r.group.maxGroup !== null ? tc("maxGroup", { count: r.group.maxGroup }) : "?"));

  return (
    <div className="pt-6">
      <div className="container-page">
        <Breadcrumbs locale={locale} items={[{ label: t("title"), href: "/areas" }, { label: tx(a.name, locale) }]} />
        <div className="mt-6 grid items-center gap-8 lg:grid-cols-2">
          <div>
            <p className="eyebrow">{a.name.en}</p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight md:text-5xl">{tx(a.name, locale)}</h1>
            <p className="mt-3 text-lg font-semibold">{tx(a.tagline, locale)}</p>
            <p className="mt-4 leading-[1.9] text-ink/90">{summary.text}</p>
            <TranslationNote picked={summary} locale={locale} status={a.translationStatus} />
            <Link href={`/search?area=${a.id}`} className={buttonClass("primary", "lg", "mt-6")}>
              {t("searchInArea")} <ArrowRight size={18} aria-hidden />
            </Link>
          </div>
          <Media image={a.image} locale={locale} className="aspect-[4/3] rounded-[32px]" priority sizes="(min-width: 1024px) 50vw, 100vw" />
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          <section>
            <h2 className="text-lg font-bold">{t("features")}</h2>
            <ul className="mt-3 space-y-2">
              {a.features.map((f, i) => (
                <li key={i} className="flex gap-2 text-[15px]">
                  <Check size={18} className="mt-0.5 shrink-0 text-forest" aria-hidden /> {tx(f, locale)}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="text-lg font-bold">{t("popularCuisines")}</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {a.cuisineHighlights.map((id) => {
                const c = getCuisine(id);
                return c ? (
                  <li key={id}>
                    <Link href={`/search?area=${a.id}&cuisine=${c.id}`} className="inline-block rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold hover:border-forest">
                      {tx(c.name, locale)}
                    </Link>
                  </li>
                ) : null;
              })}
            </ul>
          </section>
        </div>
      </div>

      {groupPicks.length ? (
        <section className="container-page mt-16">
          <SectionHeader title={t("groupPicks")} href={`/search?area=${a.id}&party=10`} linkLabel={t("searchInArea")} />
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {groupPicks.map((r) => (
              <li key={r.id}>
                <RestaurantCard {...cardProps(r, locale)} party={10} compact />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="container-page mt-16 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className="mb-5 text-2xl font-bold tracking-tight">{t("allStores")}</h2>
          <ul className="space-y-4">
            {list.map((r) => (
              <li key={r.id}>
                <RestaurantCard {...cardProps(r, locale)} compact />
              </li>
            ))}
          </ul>
        </div>
        <div className="sticky top-24 h-[60vh] self-start overflow-hidden rounded-3xl ring-1 ring-black/10">
          <StoreMap points={points} center={a.center} slugs={slugs} />
        </div>
      </section>

      {related.length ? (
        <section className="container-page mt-16">
          <h2 className="mb-5 text-2xl font-bold tracking-tight">{t("relatedFeatures")}</h2>
          <ul className="grid gap-5 md:grid-cols-3">
            {related.map((x) => (
              <li key={x.id}>
                <Link href={`/features/${x.slug}`} className="group block">
                  <Media image={x.image} locale={locale} className="aspect-[16/10] rounded-3xl" sizes="33vw" />
                  <p className="mt-3 font-bold group-hover:underline">{tx(x.title, locale)}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
