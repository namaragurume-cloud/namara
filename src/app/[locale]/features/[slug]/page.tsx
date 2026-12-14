import { ArrowRight, Info } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PartyBucketsInline } from "@/components/home/PartyBucketsInline";
import { Media } from "@/components/media/Media";
import { RestaurantCard } from "@/components/restaurant/RestaurantCard";
import { ViewTracker } from "@/components/restaurant/ViewTracker";
import { buttonClass } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { JsonLd } from "@/components/ui/JsonLd";
import { TranslationNote } from "@/components/ui/TranslationNote";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { cardProps } from "@/lib/cards";
import { getArticle, getArticles, getRestaurantById } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { pick, tx } from "@/lib/l10n";
import { alternates, site, siteUrl } from "@/lib/site";

export function generateStaticParams() {
  return getArticles().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/features/[slug]">): Promise<Metadata> {
  const { locale: l, slug } = await params;
  const locale = l as Locale;
  const a = getArticle(slug);
  if (!a) return {};
  return { title: tx(a.title, locale), description: tx(a.lead, locale), alternates: alternates(`/features/${slug}`, locale), openGraph: { type: "article", title: tx(a.title, locale) } };
}

export default async function FeaturePage({ params }: PageProps<"/[locale]/features/[slug]">) {
  const { locale: l, slug } = await params;
  const locale = l as Locale;
  setRequestLocale(locale);
  const a = getArticle(slug);
  if (!a) notFound();
  const t = await getTranslations({ locale, namespace: "feature" });
  const td = await getTranslations({ locale, namespace: "demo" });
  const title = tx(a.title, locale);
  const qs = new URLSearchParams(a.searchQuery ?? {}).toString();
  const related = a.related.map((s) => getArticle(s)).filter((x) => x !== undefined);
  const stores = a.restaurantIds.map((id) => getRestaurantById(id)).filter((r) => r !== undefined && r.published);

  return (
    <article className="pt-6">
      <ViewTracker name="article_view" props={{ article: a.slug }} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: title, datePublished: a.publishedAt, inLanguage: locale, publisher: { "@type": "Organization", name: site.name }, url: `${siteUrl()}/${locale}/features/${a.slug}` }} />
      <div className="container-page max-w-4xl">
        <Breadcrumbs locale={locale} items={[{ label: t("title"), href: "/features" }, { label: title }]} />
        <p className="mt-8 text-sm text-ink-soft">{t("published", { date: formatDate(a.publishedAt, locale) })}</p>
        <h1 className="mt-2 text-3xl font-bold leading-tight tracking-tight md:text-5xl">{title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-ink/90">{tx(a.lead, locale)}</p>
        {a.isDemo ? (
          <p className="mt-5 flex gap-2 rounded-2xl border border-dashed border-terra/60 bg-terra-50 px-4 py-3 text-sm text-terra-600">
            <Info size={16} className="mt-0.5 shrink-0" aria-hidden /> {td("article")}
          </p>
        ) : null}
      </div>
      <div className="container-page mt-8 max-w-5xl">
        <Media image={a.image} locale={locale} className="aspect-[16/8] rounded-[32px]" priority label={td("illustration")} sizes="(min-width: 1024px) 64rem, 100vw" />
      </div>
      <div className="container-page mt-12 max-w-4xl space-y-14">
        {a.sections.map((s, i) => {
          const body = pick(s.body, locale);
          return (
            <section key={i}>
              <h2 className="text-2xl font-bold tracking-tight">{tx(s.heading, locale)}</h2>
              <p className="mt-4 text-[17px] leading-[1.95]" lang={body.lang}>
                {body.text}
              </p>
              <TranslationNote picked={body} locale={locale} status={a.translationStatus} />
              {s.restaurantIds?.length ? (
                <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                  {s.restaurantIds.map((id) => {
                    const r = getRestaurantById(id);
                    return r ? (
                      <li key={id}>
                        <RestaurantCard {...cardProps(r, locale)} compact />
                      </li>
                    ) : null;
                  })}
                </ul>
              ) : null}
            </section>
          );
        })}
        <section className="rounded-[28px] bg-forest p-6 text-white md:p-8">
          <h2 className="text-xl font-bold">{t("searchCta")}</h2>
          <div className="mt-4 [&_p]:text-terra-50 [&_a]:bg-white [&_a]:text-forest">
            <PartyBucketsInline query={qs.replace(/(^|&)party=\d+/, "")} locale={locale} />
          </div>
          <Link href={`/search${qs ? `?${qs}` : ""}`} className={buttonClass("primary", "md", "mt-5")}>
            {t("searchCta")} <ArrowRight size={16} aria-hidden />
          </Link>
        </section>
        <section>
          <h2 className="mb-4 text-xl font-bold">{t("inThis")}</h2>
          <ul className="divide-y divide-line border-y border-line">
            {stores.map((r) => (
              <li key={r!.id}>
                <Link href={`/restaurants/${r!.slug}`} className="flex items-center justify-between py-3 text-[15px] font-semibold hover:text-forest">
                  {tx(r!.name, locale)} <ArrowRight size={15} aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
        {related.length ? (
          <section>
            <h2 className="mb-4 text-xl font-bold">{t("related")}</h2>
            <ul className="grid gap-5 sm:grid-cols-2">
              {related.map((x) => (
                <li key={x!.id}>
                  <Link href={`/features/${x!.slug}`} className="group flex gap-4">
                    <Media image={x!.image} locale={locale} className="aspect-square w-24 shrink-0 rounded-2xl" sizes="6rem" />
                    <span className="font-bold group-hover:underline">{tx(x!.title, locale)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </article>
  );
}
