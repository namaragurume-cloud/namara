import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Media } from "@/components/media/Media";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { regions } from "@/data/regions";
import { getAreas, getRestaurants } from "@/lib/data";
import { tx } from "@/lib/l10n";
import { alternates } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/areas">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "area" });
  return { title: t("title"), description: t("lead"), alternates: alternates("/areas", locale) };
}

export default async function AreasPage({ params }: PageProps<"/[locale]/areas">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "area" });
  const all = getRestaurants();
  return (
    <div className="container-page pt-6">
      <Breadcrumbs locale={locale} items={[{ label: t("title") }]} />
      <h1 className="mt-6 text-3xl font-bold tracking-tight md:text-4xl">{t("title")}</h1>
      <p className="mt-2 max-w-2xl text-ink-soft">{t("lead")}</p>
      <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {getAreas().map((a) => {
          const count = all.filter((r) => r.areaId === a.id).length;
          return (
            <li key={a.id}>
              <Link href={`/areas/${a.slug}`} className="group block">
                <Media image={a.image} locale={locale} className="aspect-[16/10] rounded-3xl" sizes="(min-width: 1024px) 33vw, 100vw" />
                <div className="mt-3 flex items-baseline justify-between gap-3">
                  <h2 className="text-xl font-bold group-hover:underline">{tx(a.name, locale)}</h2>
                  <span className="text-sm font-semibold text-forest">{t("storeCount", { count })}</span>
                </div>
                <p className="mt-1 text-sm text-ink-soft">{tx(a.tagline, locale)}</p>
              </Link>
            </li>
          );
        })}
      </ul>
      <section className="mt-16 rounded-3xl border border-dashed border-line p-6">
        <h2 className="font-bold">{t("comingSoon")}</h2>
        <p className="mt-1 text-sm text-ink-soft">{t("comingSoonLead")}</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {regions.filter((r) => !r.active).map((r) => (
            <li key={r.id} className="rounded-full bg-cream-200 px-3 py-1.5 text-sm text-ink-soft">{tx(r.name, locale)}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
