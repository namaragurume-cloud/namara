import { ArrowUpRight, ExternalLink, Info, MapPin, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Avatar } from "@/components/home/CreatorPicks";
import { Media } from "@/components/media/Media";
import { FavoriteButton } from "@/components/restaurant/FavoriteButton";
import { MiniMap } from "@/components/restaurant/MiniMap";
import { PartyFitChecker } from "@/components/restaurant/PartyFitChecker";
import { ReservationPanel, StickyReserveBar } from "@/components/restaurant/ReservationPanel";
import { RestaurantCard } from "@/components/restaurant/RestaurantCard";
import { Reviews } from "@/components/restaurant/Reviews";
import { TriValue } from "@/components/restaurant/TriValue";
import { ViewTracker } from "@/components/restaurant/ViewTracker";
import { DemoBadge, Pill } from "@/components/ui/Badge";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { JsonLd } from "@/components/ui/JsonLd";
import { Stars } from "@/components/ui/Stars";
import { TranslationNote } from "@/components/ui/TranslationNote";
import { Link } from "@/i18n/navigation";
import { localeLabels, type Locale } from "@/i18n/locales";
import { getAllReviews, getArea, getCreatorById, getCuisine, getNearby, getRating, getRecommendationsFor, getRestaurant, getRestaurants } from "@/lib/data";
import { formatDate, yen, yenRange } from "@/lib/format";
import { pick, tx } from "@/lib/l10n";
import type { Tri } from "@/lib/types";
import { alternates, siteUrl } from "@/lib/site";

export function generateStaticParams() {
  return getRestaurants().map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/restaurants/[slug]">): Promise<Metadata> {
  const { locale: l, slug } = await params;
  const locale = l as Locale;
  const r = getRestaurant(slug);
  if (!r) return {};
  const area = getArea(r.areaId);
  const title = `${tx(r.name, locale)}（${area ? tx(area.name, locale) : ""}）`;
  return {
    title,
    description: tx(r.catchphrase, locale) + " " + tx(r.description, locale).slice(0, 110),
    alternates: alternates(`/restaurants/${slug}`, locale),
    openGraph: { title, description: tx(r.catchphrase, locale) },
  };
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,9.5rem)_1fr] gap-4 py-3 text-[15px] sm:grid-cols-[12rem_1fr]">
      <dt className="text-ink-soft">{label}</dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  );
}

export default async function RestaurantPage({ params }: PageProps<"/[locale]/restaurants/[slug]">) {
  const { locale: l, slug } = await params;
  const locale = l as Locale;
  setRequestLocale(locale);
  const r = getRestaurant(slug);
  if (!r) notFound();
  const t = await getTranslations({ locale, namespace: "restaurant" });
  const tc = await getTranslations({ locale, namespace: "card" });
  const td = await getTranslations({ locale, namespace: "demo" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const tr = await getTranslations({ locale, namespace: "reviews" });
  const area = getArea(r.areaId)!;
  const cuisineNames = r.cuisineIds.map((id) => tx(getCuisine(id)!.name, locale));
  const rating = getRating(r.id);
  const recs = getRecommendationsFor(r.id);
  const nearby = getNearby(r.id);
  const allReviews = getAllReviews();
  const name = tx(r.name, locale);
  const desc = pick(r.description, locale);
  const g = r.group;
  const tv = r.traveler;
  const unknown = <TriValue value="unknown" />;
  const num = (n: number | null, key: "unit" | "seats" = "unit") => (n === null ? unknown : <strong>{t(key, { count: n })}</strong>);
  const langList = (ls: Locale[]) => (ls.length ? ls.map((x) => localeLabels[x].native).join(" / ") : t("japaneseOnly"));
  const tri = (v: Tri) => <TriValue value={v} />;

  return (
    <div className="pb-28 md:pb-10">
      <ViewTracker name="restaurant_view" props={{ restaurant: r.slug }} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Restaurant",
          name,
          description: desc.text,
          servesCuisine: cuisineNames,
          priceRange: yenRange(r.budget.min, r.budget.max, "ja"),
          url: `${siteUrl()}/${locale}/restaurants/${r.slug}`,
          geo: { "@type": "GeoCoordinates", latitude: r.location.lat, longitude: r.location.lng },
          ...(r.isDemo ? {} : { address: tx(r.address, locale) }),
          ...(rating.count && !r.isDemo ? { aggregateRating: { "@type": "AggregateRating", ratingValue: rating.average, reviewCount: rating.count } } : {}),
        }}
      />
      <div className="container-page pt-6">
        <Breadcrumbs
          locale={locale}
          items={[
            { label: tn("search"), href: "/search" },
            { label: tx(area.name, locale), href: `/areas/${area.slug}` },
            { label: name },
          ]}
        />

        {r.isDemo ? (
          <p className="mt-4 flex items-start gap-2 rounded-2xl border border-dashed border-terra/60 bg-terra-50 px-4 py-3 text-sm text-terra-600">
            <Info size={16} className="mt-0.5 shrink-0" aria-hidden /> {td("storeNote")}
          </p>
        ) : null}

        {/* 上部：店舗名・評価・基本情報 */}
        <header className="mt-5 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
              {r.isDemo ? <DemoBadge label={td("store")} /> : null}
              <span>{cuisineNames.join(" ・ ")}</span>
              <span aria-hidden>·</span>
              <Link href={`/areas/${area.slug}`} className="hover:underline">
                {tx(area.name, locale)}
              </Link>
            </div>
            <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">{name}</h1>
            {locale !== "ja" ? <p className="mt-1 text-sm text-ink-soft" lang="ja">{r.name.ja}</p> : null}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[15px]">
              {rating.count ? (
                <a href="#reviews" className="inline-flex items-center gap-1.5 hover:underline">
                  <Stars value={rating.average} size={16} />
                  <strong>{rating.average.toFixed(1)}</strong>
                  <span className="text-ink-soft">({tc("reviews", { count: rating.count })})</span>
                </a>
              ) : (
                <span className="text-ink-soft">{tc("noReviews")}</span>
              )}
              <span>
                <strong>{yenRange(r.budget.min, r.budget.max, locale)}</strong> <span className="text-sm text-ink-soft">/ {tc("perPerson")}</span>
              </span>
            </div>
          </div>
          <FavoriteButton slug={r.slug} withLabel />
        </header>

        {/* ギャラリー */}
        <section aria-label={t("gallery")} className="mt-6">
          <div className="no-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-4 md:grid-rows-2 md:overflow-visible md:px-0">
            {r.images.map((img, i) => (
              <Media
                key={i}
                image={img}
                locale={locale}
                priority={i === 0}
                label={td("illustration")}
                className={i === 0 ? "aspect-[4/3] w-[85%] shrink-0 snap-start rounded-3xl md:col-span-2 md:row-span-2 md:w-auto" : "aspect-[4/3] w-[70%] shrink-0 snap-start rounded-3xl md:col-span-2 md:w-auto"}
                sizes="(min-width: 768px) 50vw, 85vw"
              />
            ))}
          </div>
        </section>
      </div>

      <div className="container-page mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-12">
          {/* グループ対応情報（最重要） */}
          <section aria-labelledby="group-title" className="rounded-[28px] bg-forest-50 p-5 ring-1 ring-forest/15 md:p-7">
            <h2 id="group-title" className="text-2xl font-bold tracking-tight text-forest">{t("groupTitle")}</h2>
            <p className="mt-1 text-sm text-ink-soft">{t("groupLead")}</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                [t("maxGroup"), g.maxGroup],
                [t("maxSameTable"), g.maxSameTable],
                [t("totalSeats"), g.totalSeats],
              ].map(([label, value], i) => (
                <div key={i} className="rounded-2xl bg-white p-4 ring-1 ring-forest/10">
                  <p className="text-xs font-semibold text-ink-soft">{label as string}</p>
                  <p className="mt-1 text-3xl font-extrabold tracking-tight text-forest">
                    {value === null ? <span className="text-base">{unknown}</span> : <>{value as number}<span className="ml-1 text-base font-bold">{i === 2 ? t("seats", { count: "" }).trim() : t("unit", { count: "" }).trim()}</span></>}
                  </p>
                </div>
              ))}
            </div>
            <dl className="mt-4 divide-y divide-forest/10 rounded-2xl bg-white px-4 ring-1 ring-forest/10">
              <Row label={t("privateRoom")}>{tri(g.privateRoom)}</Row>
              <Row label={t("privateRoomCapacity")}>{g.privateRoom === "no" ? <span className="text-ink-soft">—</span> : g.privateRoomCapacity ? <strong>{t("range", { min: g.privateRoomCapacity.min, max: g.privateRoomCapacity.max })}</strong> : unknown}</Row>
              <Row label={t("buyout")}>{tri(g.fullBuyout)}</Row>
              {g.fullBuyout === "yes" ? <Row label={t("buyoutCapacity")}>{num(g.buyoutCapacity)}</Row> : null}
              <Row label={t("groupCourse")}>{tri(g.groupCourse)}</Row>
            </dl>
            <div className="mt-4">
              <Suspense fallback={<div className="h-24" />}>
                <PartyFitChecker group={g} />
              </Suspense>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-ink-soft">{(await getTranslations({ locale, namespace: "search" }))("groupDisclaimer")}</p>
          </section>

          {/* 紹介文 */}
          <section>
            <p className="text-xl font-bold leading-snug">{tx(r.catchphrase, locale)}</p>
            <p className="mt-3 text-[16px] leading-[1.9] text-ink/90" lang={desc.lang}>
              {desc.text}
            </p>
            <TranslationNote picked={desc} locale={locale} status={r.translationStatus} />
          </section>

          {/* おすすめ料理 */}
          {r.menus.length ? (
            <section aria-labelledby="menu-title">
              <h2 id="menu-title" className="text-2xl font-bold tracking-tight">{t("menusTitle")}</h2>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {r.menus.map((m) => (
                  <li key={m.id} className="overflow-hidden rounded-3xl bg-white ring-1 ring-black/5">
                    <Media image={m.image} locale={locale} className="aspect-[16/9]" sizes="(min-width: 640px) 33vw, 100vw" label={td("illustration")} />
                    <div className="p-4">
                      <div className="flex flex-wrap gap-1.5">
                        {m.isGroupCourse ? <Pill tone="forest">{t("groupCourseBadge")}</Pill> : null}
                        {m.minPeople ? <Pill tone="outline">{t("minPeople", { count: m.minPeople })}</Pill> : null}
                        {m.allYouCanDrink === "yes" ? <Pill tone="terra">{t("allYouCanDrink")}</Pill> : null}
                      </div>
                      <h3 className="mt-2 font-bold leading-snug">{tx(m.name, locale)}</h3>
                      <p className="mt-1 text-sm text-ink-soft">{tx(m.description, locale)}</p>
                      <p className="mt-3 flex items-baseline justify-between gap-2">
                        <span className="text-lg font-extrabold">
                          {m.price !== null ? yen(m.price, locale) : <span className="text-sm font-semibold text-warn">{t("priceUnknown")}</span>}
                          {m.price !== null && m.priceUnit === "person" ? <span className="ml-1 text-xs font-normal text-ink-soft">/ {t("perPerson")}</span> : null}
                        </span>
                        <span className="text-[11px] text-ink-soft">{m.checkedAt ? t("checkedAt", { date: formatDate(m.checkedAt, locale) }) : t("notChecked")}</span>
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {/* 発信者の紹介 */}
          {recs.length ? (
            <section aria-labelledby="creator-title">
              <h2 id="creator-title" className="text-2xl font-bold tracking-tight">{t("creatorsTitle")}</h2>
              <ul className="mt-5 space-y-4">
                {recs.map((rec) => {
                  const c = getCreatorById(rec.creatorId)!;
                  return (
                    <li key={rec.id} className="flex gap-4 rounded-3xl bg-white p-4 ring-1 ring-black/5">
                      <div className="relative aspect-[9/16] w-24 shrink-0 overflow-hidden rounded-2xl">
                        <Media image={rec.video.poster} locale={locale} className="h-full w-full" sizes="6rem" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Avatar creator={c} size={28} locale={locale} />
                          <Link href={`/creators/${c.slug}`} className="font-bold hover:underline">{tx(c.name, locale)}</Link>
                          {c.isDemo ? <DemoBadge label={td("creator")} /> : null}
                          {rec.sponsored ? <Pill tone="terra" className="!py-0.5">{t("sponsored")}</Pill> : null}
                        </div>
                        <p className="mt-2 text-[15px] leading-relaxed">“{tx(rec.comment, locale)}”</p>
                        {rec.sponsored ? <p className="mt-1 text-xs text-terra-600">{t("sponsoredNote")}</p> : null}
                        <p className="mt-2 text-xs text-ink-soft">{t("videoPending")}</p>
                        {c.sns.map((s) => (
                          <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-forest hover:underline">
                            {s.handle ?? s.type} <ExternalLink size={13} aria-hidden />
                          </a>
                        ))}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}

          {/* 旅行者向け情報 */}
          <section aria-labelledby="traveler-title">
            <h2 id="traveler-title" className="text-2xl font-bold tracking-tight">{t("travelerTitle")}</h2>
            <dl className="mt-4 divide-y divide-line border-y border-line">
              <Row label={t("foreignMenu")}>{tri(tv.foreignMenu)}</Row>
              {tv.foreignMenu === "yes" ? <Row label={t("menuLanguages")}>{langList(tv.menuLanguages)}</Row> : null}
              <Row label={t("staffLanguages")}>{langList(tv.staffLanguages)}</Row>
              <Row label={t("photoMenu")}>{tri(tv.photoMenu)}</Row>
              <Row label={t("creditCard")}>{tri(tv.creditCard)}</Row>
              <Row label={t("qrPayment")}>{tri(tv.qrPayment)}</Row>
              <Row label={t("icCard")}>{tri(tv.icCard)}</Row>
              <Row label={t("kidsFriendly")}>{tri(tv.kidsFriendly)}</Row>
              <Row label={t("vegetarian")}>{tri(tv.vegetarian)}</Row>
              <Row label={t("vegan")}>{tri(tv.vegan)}</Row>
              <Row label={t("halal")}>{tri(tv.halal)}</Row>
              <Row label={t("allergyConsult")}>{tri(tv.allergyConsult)}</Row>
            </dl>
            <p className="mt-3 flex gap-2 text-xs leading-relaxed text-ink-soft">
              <ShieldCheck size={14} className="mt-0.5 shrink-0" aria-hidden /> {t("travelerNote")}
            </p>
          </section>

          {/* 口コミ */}
          <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-24">
            <h2 id="reviews-title" className="mb-4 text-2xl font-bold tracking-tight">{tr("title")}</h2>
            <Reviews restaurantId={r.id} slug={r.slug} reviews={allReviews.filter((x) => x.restaurantId === r.id)} />
          </section>

          {/* 店舗情報 */}
          <section aria-labelledby="info-title">
            <h2 id="info-title" className="text-2xl font-bold tracking-tight">{t("infoTitle")}</h2>
            <dl className="mt-4 divide-y divide-line border-y border-line">
              <Row label={t("address")}>{tx(r.address, locale)}</Row>
              <Row label={t("phone")}>{r.phone ?? <span className="text-ink-soft">{r.isDemo ? t("demoPhone") : t("notListed")}</span>}</Row>
              <Row label={t("hours")}>{tx(r.hours, locale)}</Row>
              <Row label={t("closed")}>{tx(r.closed, locale)}</Row>
              <Row label={t("station")}>{tx(r.nearestStation, locale)}</Row>
              <Row label={t("access")}>{tx(r.access, locale)}</Row>
              <Row label={t("website")}>{r.website ? <a href={r.website} target="_blank" rel="noopener noreferrer" className="text-forest underline">{r.website}</a> : <span className="text-ink-soft">{t("notListed")}</span>}</Row>
              <Row label={t("sns")}>{r.sns.length ? r.sns.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="mr-3 text-forest underline">{s.type}</a>) : <span className="text-ink-soft">{t("notListed")}</span>}</Row>
            </dl>
            <div className="mt-5 h-72 overflow-hidden rounded-3xl ring-1 ring-black/10">
              <MiniMap id={r.id} position={r.location} label={name} />
            </div>
            <a href={`https://www.openstreetmap.org/?mlat=${r.location.lat}&mlon=${r.location.lng}#map=17/${r.location.lat}/${r.location.lng}`} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:underline">
              <MapPin size={15} aria-hidden /> {t("openInMaps")} <ExternalLink size={13} aria-hidden />
            </a>
            <div className="mt-5 space-y-1 text-xs text-ink-soft">
              <p>{r.verifiedAt ? t("verifiedAt", { date: formatDate(r.verifiedAt, locale) }) : t("notVerified")}</p>
              <p>{t("source", { source: r.source })}</p>
              <p>
                <Link href={`/contact?topic=correction&restaurant=${r.slug}`} className="underline">{t("reportIssue")}</Link>
              </p>
            </div>
          </section>
        </div>

        {/* 予約導線（PC は右側に固定、スマホは下部固定バーからここへ） */}
        <aside className="lg:order-none">
          <div id="reserve" className="scroll-mt-24 rounded-[28px] bg-white p-5 shadow-soft ring-1 ring-black/5 lg:sticky lg:top-24">
            <h2 className="text-lg font-bold">{t("reserveTitle")}</h2>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{t("reserveLead")}</p>
            <div className="mt-4">
              <ReservationPanel slug={r.slug} links={r.reservations} isDemo={r.isDemo} />
            </div>
            <div className="mt-5 rounded-2xl bg-forest-50 p-3 text-[13px]">
              <p className="font-semibold text-forest">{tc("maxGroup", { count: g.maxGroup ?? 0 })}{g.maxSameTable ? ` ・ ${tc("sameTableShort", { count: g.maxSameTable })}` : ""}</p>
              <p className="mt-1 text-ink-soft">{tx(r.hours, locale)}</p>
            </div>
          </div>
        </aside>
      </div>

      {/* 周辺のおすすめ */}
      {nearby.length ? (
        <section className="container-page mt-16" aria-labelledby="nearby-title">
          <h2 id="nearby-title" className="mb-5 text-2xl font-bold tracking-tight">{t("nearbyTitle")}</h2>
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {nearby.map((n) => (
              <li key={n.id}>
                <RestaurantCard
                  restaurant={n}
                  rating={getRating(n.id)}
                  labels={{ areaName: tx(getArea(n.areaId)!.name, locale), cuisineNames: n.cuisineIds.map((id) => tx(getCuisine(id)!.name, locale)) }}
                  locale={locale}
                  compact
                />
              </li>
            ))}
          </ul>
          <Link href={`/search?area=${area.id}`} className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-forest hover:underline">
            {tx(area.name, locale)} <ArrowUpRight size={15} aria-hidden />
          </Link>
        </section>
      ) : null}

      <StickyReserveBar name={name} budget={`${yenRange(r.budget.min, r.budget.max, locale)} / ${tc("perPerson")}`} />
    </div>
  );
}
