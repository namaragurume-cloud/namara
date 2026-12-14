import { ExternalLink, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Avatar, VideoCard } from "@/components/home/CreatorPicks";
import { RestaurantCard } from "@/components/restaurant/RestaurantCard";
import { DemoBadge, Pill } from "@/components/ui/Badge";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { TranslationNote } from "@/components/ui/TranslationNote";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { cardProps } from "@/lib/cards";
import { getCreator, getCreators, getCuisine, getRecommendationsBy, getRestaurantById } from "@/lib/data";
import { pick, tx } from "@/lib/l10n";
import { alternates } from "@/lib/site";

export function generateStaticParams() {
  return getCreators().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/creators/[slug]">): Promise<Metadata> {
  const { locale: l, slug } = await params;
  const locale = l as Locale;
  const c = getCreator(slug);
  if (!c) return {};
  return { title: tx(c.name, locale), description: tx(c.bio, locale), alternates: alternates(`/creators/${slug}`, locale) };
}

export default async function CreatorPage({ params }: PageProps<"/[locale]/creators/[slug]">) {
  const { locale: l, slug } = await params;
  const locale = l as Locale;
  setRequestLocale(locale);
  const c = getCreator(slug);
  if (!c) notFound();
  const t = await getTranslations({ locale, namespace: "creator" });
  const td = await getTranslations({ locale, namespace: "demo" });
  const recs = getRecommendationsBy(c.id);
  const bio = pick(c.bio, locale);
  return (
    <div className="container-page pt-6">
      <Breadcrumbs locale={locale} items={[{ label: t("title"), href: "/creators" }, { label: tx(c.name, locale) }]} />
      <header className="mt-8 flex flex-col gap-6 md:flex-row md:items-center">
        <Avatar creator={c} size={120} locale={locale} />
        <div>
          <div className="flex flex-wrap gap-2">
            {c.partner ? (
              <Pill tone="forest">
                <ShieldCheck size={12} aria-hidden /> {t("partner")}
              </Pill>
            ) : null}
            {c.isDemo ? <DemoBadge label={td("creator")} /> : null}
          </div>
          <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">{tx(c.name, locale)}</h1>
          <p className="mt-3 max-w-2xl leading-relaxed text-ink/90">{bio.text}</p>
          <TranslationNote picked={bio} locale={locale} status={c.translationStatus} />
          <p className="mt-3 text-sm text-ink-soft">
            {t("specialties")}:{" "}
            {c.specialties.map((id, i) => {
              const cu = getCuisine(id)!;
              return (
                <span key={id}>
                  {i ? " / " : ""}
                  <Link href={`/cuisines/${cu.slug}`} className="underline">
                    {tx(cu.name, locale)}
                  </Link>
                </span>
              );
            })}
          </p>
          {c.sns.length ? (
            <ul className="mt-4 flex flex-wrap gap-2">
              {c.sns.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-forest px-4 text-sm font-semibold text-white">
                    {s.type === "instagram" ? "Instagram" : s.type} {s.handle} <ExternalLink size={14} aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </header>

      <section className="mt-14">
        <h2 className="mb-5 text-2xl font-bold tracking-tight">{t("videos")}</h2>
        {recs.length ? (
          <div className="no-scrollbar -mx-5 flex snap-x gap-4 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-4 md:px-0">
            {recs.map((rec) => (
              <VideoCard key={rec.id} rec={rec} locale={locale} />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl bg-white p-5 text-sm text-ink-soft ring-1 ring-black/5">{t("noRecommendations")}</p>
        )}
      </section>

      {recs.length ? (
        <section className="mt-14">
          <h2 className="mb-5 text-2xl font-bold tracking-tight">{t("recommended")}</h2>
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {recs.map((rec) => {
              const r = getRestaurantById(rec.restaurantId);
              return r ? (
                <li key={rec.id}>
                  <RestaurantCard {...cardProps(r, locale)} compact />
                </li>
              ) : null;
            })}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
