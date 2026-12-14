import { ArrowRight, Building2, Globe2, MapPinned, Store, Ticket, Users } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CreatorPicks } from "@/components/home/CreatorPicksSection";
import { PartyBuckets } from "@/components/home/PartyBuckets";
import { FoodArt } from "@/components/media/FoodArt";
import { Media } from "@/components/media/Media";
import { SearchForm } from "@/components/search/SearchForm";
import { DemoBadge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/button";
import { JsonLd } from "@/components/ui/JsonLd";
import { SectionHeader } from "@/components/ui/Section";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { getAllReviews, getAreas, getArticles, getCuisines, getRestaurants } from "@/lib/data";
import { tx } from "@/lib/l10n";
import { search } from "@/lib/search";
import { site, siteUrl } from "@/lib/site";

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale: l } = await params;
  const locale = l as Locale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "home" });
  const tc = await getTranslations({ locale, namespace: "common" });
  const td = await getTranslations({ locale, namespace: "demo" });
  const tf = await getTranslations({ locale, namespace: "footer" });
  const areas = getAreas();
  const cuisines = getCuisines();
  const restaurants = getRestaurants();
  const reviews = getAllReviews();
  const articles = getArticles();
  const countBy = (f: Parameters<typeof search>[2]) => search(restaurants, reviews, f).length;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: site.name,
          alternateName: site.nameJa,
          url: `${siteUrl()}/${locale}`,
          potentialAction: { "@type": "SearchAction", target: `${siteUrl()}/${locale}/search?party={party}`, "query-input": "required name=party" },
        }}
      />

      {/* 1. ファーストビュー + 2. 検索フォーム */}
      <section className="relative overflow-hidden border-b border-line/70">
        <div className="container-page relative grid items-center gap-8 pb-10 pt-10 md:pb-16 md:pt-14 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <p className="eyebrow">{t("eyebrow")}</p>
            <h1 className="h-display mt-4 text-[2.7rem] text-forest sm:text-6xl lg:text-[4.6rem]">
              Eat Local.
              <br />
              Enjoy Together.
            </h1>
            {locale !== "en" ? <p className="mt-4 text-lg font-semibold text-ink md:text-xl">{tf("tagline")}</p> : null}
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink-soft md:text-base">{t("heroLead")}</p>
          </div>
          <div className="relative hidden lg:block">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[36px] shadow-lift">
              <FoodArt kind="table" tone={0} className="absolute inset-0 h-full w-full" title="" />
            </div>
            <span className="absolute -bottom-3 left-6 rounded-full bg-white px-3 py-1 text-[11px] text-ink-soft shadow-soft">{td("illustration")}</span>
          </div>
        </div>
        <div className="container-page relative pb-12 md:pb-16">
          <p className="mb-3 flex items-center gap-2 text-sm font-bold text-forest">
            <Users size={16} aria-hidden /> {t("partyCallout")}
          </p>
          <SearchForm areas={areas} cuisines={cuisines} variant="hero" />
        </div>
      </section>

      {/* 3. 人数別おすすめ */}
      <section className="container-page py-16 md:py-20">
        <SectionHeader eyebrow="Group size" title={t("partyTitle")} lead={t("partyLead")} />
        <PartyBuckets locale={locale} />
      </section>

      {/* 4. 料理ジャンル */}
      <section className="border-y border-line/70 bg-white py-16 md:py-20">
        <div className="container-page">
          <SectionHeader eyebrow="Cuisine" title={t("cuisineTitle")} href="/cuisines" linkLabel={t("seeAll")} />
          <ul className="no-scrollbar -mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0">
            {cuisines.map((c) => (
              <li key={c.id} className="w-40 shrink-0 snap-start md:w-auto">
                <Link href={`/cuisines/${c.slug}`} className="group block">
                  <Media image={c.image} locale={locale} className="aspect-square rounded-2xl transition-transform duration-300 group-hover:scale-[1.02]" sizes="(min-width: 768px) 20vw, 10rem" />
                  <p className="mt-2.5 text-[15px] font-bold leading-tight group-hover:underline">{tx(c.name, locale)}</p>
                  <p className="text-xs text-ink-soft">{tc("stores", { count: countBy({ cuisine: c.id, sort: "match" }) })}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. エリア */}
      <section className="container-page py-16 md:py-20">
        <SectionHeader eyebrow="Area" title={t("areaTitle")} href="/areas" linkLabel={t("seeAll")} />
        <ul className="grid gap-x-10 border-t border-line md:grid-cols-2">
          {areas.map((a, i) => (
            <li key={a.id} className="border-b border-line">
              <Link href={`/areas/${a.slug}`} className="group flex items-center gap-4 py-4">
                <span className="w-6 text-sm font-semibold tabular-nums text-ink-soft">{String(i + 1).padStart(2, "0")}</span>
                <Media image={a.image} locale={locale} className="h-16 w-16 shrink-0 rounded-xl" sizes="4rem" />
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-bold group-hover:text-forest">{tx(a.name, locale)}</span>
                  <span className="block truncate text-[13px] text-ink-soft">{tx(a.tagline, locale)}</span>
                </span>
                <span className="text-sm font-semibold text-forest">{tc("stores", { count: countBy({ area: a.id, sort: "match" }) })}</span>
                <ArrowRight size={16} className="text-ink-soft transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 6. 地元発信者のおすすめ */}
      <section className="bg-cream-200/60 py-16 md:py-20">
        <div className="container-page">
          <SectionHeader eyebrow="Local voices" title={t("creatorsTitle")} lead={t("creatorsLead")} href="/creators" linkLabel={t("seeAll")} />
          <CreatorPicks locale={locale} />
        </div>
      </section>

      {/* 7. グルメ特集 */}
      <section className="container-page py-16 md:py-20">
        <SectionHeader eyebrow="Features" title={t("featuresTitle")} href="/features" linkLabel={t("seeAll")} />
        <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          {articles.slice(0, 1).map((a) => (
            <Link key={a.id} href={`/features/${a.slug}`} className="group block">
              <div className="relative">
                <Media image={a.image} locale={locale} className="aspect-[16/10] rounded-3xl" sizes="(min-width: 1024px) 55vw, 100vw" />
                {a.isDemo ? <DemoBadge label="Demo" className="absolute left-4 top-4" /> : null}
              </div>
              <h3 className="mt-4 text-2xl font-bold tracking-tight group-hover:underline">{tx(a.title, locale)}</h3>
              <p className="mt-2 line-clamp-2 text-[15px] text-ink-soft">{tx(a.lead, locale)}</p>
            </Link>
          ))}
          <ul className="divide-y divide-line border-y border-line">
            {articles.slice(1, 5).map((a) => (
              <li key={a.id}>
                <Link href={`/features/${a.slug}`} className="group flex gap-4 py-4">
                  <Media image={a.image} locale={locale} className="aspect-square w-24 shrink-0 rounded-2xl" sizes="6rem" />
                  <span className="min-w-0">
                    <span className="block text-base font-bold leading-snug group-hover:underline">{tx(a.title, locale)}</span>
                    <span className="mt-1 line-clamp-2 block text-[13px] text-ink-soft">{tx(a.lead, locale)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 価値・事業者向け導線 */}
      <section className="container-page">
        <div className="rounded-[36px] bg-forest px-6 py-12 text-white md:px-12 md:py-16">
          <h2 className="max-w-3xl text-2xl font-bold leading-snug tracking-tight md:text-[2rem]">{t("valueTitle")}</h2>
          <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {([
              ["group", Users],
              ["local", MapPinned],
              ["language", Globe2],
              ["booking", Ticket],
            ] as const).map(([key, Icon]) => (
              <li key={key}>
                <Icon size={26} className="text-terra" aria-hidden />
                <p className="mt-3 text-lg font-bold">{t(`values.${key}`)}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-white/75">{t(`values.${key}Body`)}</p>
              </li>
            ))}
          </ul>
          <div className="mt-12 border-t border-white/15 pt-8">
            <p className="text-lg font-bold">{t("partnerTitle")}</p>
            <p className="mt-1 text-sm text-white/75">{t("partnerLead")}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/for-partners" className={buttonClass("light", "md")}>
                <Building2 size={17} aria-hidden /> {t("partnerHotel")}
              </Link>
              <Link href="/for-restaurants" className={buttonClass("primary", "md")}>
                <Store size={17} aria-hidden /> {t("partnerRestaurant")}
              </Link>
              <Link href="/about" className="inline-flex h-11 items-center gap-1.5 px-3 text-[15px] font-semibold text-white underline-offset-4 hover:underline">
                {t("partnerAbout")} <ArrowRight size={16} aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
