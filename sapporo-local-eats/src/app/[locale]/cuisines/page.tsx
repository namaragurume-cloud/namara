import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Media } from "@/components/media/Media";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { getCuisines, getRestaurants } from "@/lib/data";
import { tx } from "@/lib/l10n";
import { alternates } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/cuisines">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "cuisine" });
  return { title: t("title"), description: t("lead"), alternates: alternates("/cuisines", locale) };
}

export default async function CuisinesPage({ params }: PageProps<"/[locale]/cuisines">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "cuisine" });
  const tc = await getTranslations({ locale, namespace: "common" });
  const all = getRestaurants();
  return (
    <div className="container-page pt-6">
      <Breadcrumbs locale={locale} items={[{ label: t("title") }]} />
      <h1 className="mt-6 text-3xl font-bold tracking-tight md:text-4xl">{t("title")}</h1>
      <p className="mt-2 max-w-2xl text-ink-soft">{t("lead")}</p>
      <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {getCuisines().map((c) => (
          <li key={c.id}>
            <Link href={`/cuisines/${c.slug}`} className="group block">
              <Media image={c.image} locale={locale} className="aspect-[4/3] rounded-3xl" sizes="(min-width: 1024px) 33vw, 50vw" />
              <div className="mt-3 flex items-baseline justify-between gap-3">
                <h2 className="text-xl font-bold group-hover:underline">{tx(c.name, locale)}</h2>
                <span className="text-sm font-semibold text-forest">{tc("stores", { count: all.filter((r) => r.cuisineIds.includes(c.id)).length })}</span>
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{tx(c.description, locale)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
