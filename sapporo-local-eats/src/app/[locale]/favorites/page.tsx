import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { FavoritesView } from "@/components/restaurant/FavoritesView";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import type { Locale } from "@/i18n/locales";
import { cardProps } from "@/lib/cards";
import { getRestaurants } from "@/lib/data";
import { alternates } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/favorites">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "favorites" });
  return { title: t("title"), alternates: alternates("/favorites", locale), robots: { index: false } };
}

export default async function FavoritesPage({ params }: PageProps<"/[locale]/favorites">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "favorites" });
  const items = getRestaurants().map((r) => {
    const { locale: _l, ...rest } = cardProps(r, locale);
    void _l;
    return rest;
  });
  return (
    <div className="container-page max-w-5xl pt-6">
      <Breadcrumbs locale={locale} items={[{ label: t("title") }]} />
      <h1 className="mt-6 text-3xl font-bold tracking-tight md:text-4xl">{t("title")}</h1>
      <p className="mt-2 text-ink-soft">{t("lead")}</p>
      <div className="mt-8">
        <Suspense>
          <FavoritesView items={items} />
        </Suspense>
      </div>
    </div>
  );
}
