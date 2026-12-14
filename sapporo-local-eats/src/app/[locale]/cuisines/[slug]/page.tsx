import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PartyBucketsInline } from "@/components/home/PartyBucketsInline";
import { Media } from "@/components/media/Media";
import { RestaurantCard } from "@/components/restaurant/RestaurantCard";
import { buttonClass } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { TranslationNote } from "@/components/ui/TranslationNote";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { cardProps } from "@/lib/cards";
import { getAllReviews, getCuisine, getCuisines, getRestaurants } from "@/lib/data";
import { pick, tx } from "@/lib/l10n";
import { search } from "@/lib/search";
import { alternates } from "@/lib/site";

export function generateStaticParams() {
  return getCuisines().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/cuisines/[slug]">): Promise<Metadata> {
  const { locale: l, slug } = await params;
  const locale = l as Locale;
  const c = getCuisine(slug);
  if (!c) return {};
  return { title: tx(c.name, locale), description: tx(c.description, locale), alternates: alternates(`/cuisines/${slug}`, locale) };
}

export default async function CuisinePage({ params }: PageProps<"/[locale]/cuisines/[slug]">) {
  const { locale: l, slug } = await params;
  const locale = l as Locale;
  setRequestLocale(locale);
  const c = getCuisine(slug);
  if (!c) notFound();
  const t = await getTranslations({ locale, namespace: "cuisine" });
  const name = tx(c.name, locale);
  const list = search(getRestaurants(), getAllReviews(), { cuisine: c.id, sort: "match" });
  const desc = pick(c.description, locale);
  return (
    <div className="container-page pt-6">
      <Breadcrumbs locale={locale} items={[{ label: t("title"), href: "/cuisines" }, { label: name }]} />
      <div className="mt-6 grid items-center gap-8 lg:grid-cols-[1fr_1fr]">
        <div>
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">{name}</h1>
          <p className="mt-4 leading-[1.9] text-ink/90">{desc.text}</p>
          <TranslationNote picked={desc} locale={locale} status={c.translationStatus} />
          <div className="mt-6">
            <PartyBucketsInline query={`cuisine=${c.id}`} locale={locale} />
          </div>
        </div>
        <Media image={c.image} locale={locale} className="aspect-[4/3] rounded-[32px]" priority sizes="(min-width: 1024px) 50vw, 100vw" />
      </div>
      <section className="mt-14">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-2xl font-bold tracking-tight">{t("stores", { name })}</h2>
          <Link href={`/search?cuisine=${c.id}`} className={buttonClass("outline", "sm")}>
            {t("searchIn", { name })} <ArrowRight size={15} aria-hidden />
          </Link>
        </div>
        <ul className="space-y-4">
          {list.map(({ restaurant }) => (
            <li key={restaurant.id}>
              <RestaurantCard {...cardProps(restaurant, locale)} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
