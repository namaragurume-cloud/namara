import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Media } from "@/components/media/Media";
import { DemoBadge } from "@/components/ui/Badge";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { getArticles } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { tx } from "@/lib/l10n";
import { alternates } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/features">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "feature" });
  return { title: t("title"), description: t("lead"), alternates: alternates("/features", locale) };
}

export default async function FeaturesPage({ params }: PageProps<"/[locale]/features">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "feature" });
  const [first, ...rest] = getArticles();
  return (
    <div className="container-page pt-6">
      <Breadcrumbs locale={locale} items={[{ label: t("title") }]} />
      <h1 className="mt-6 text-3xl font-bold tracking-tight md:text-4xl">{t("title")}</h1>
      <p className="mt-2 text-ink-soft">{t("lead")}</p>
      <Link href={`/features/${first.slug}`} className="group mt-10 grid items-center gap-6 md:grid-cols-[1.3fr_1fr]">
        <div className="relative">
          <Media image={first.image} locale={locale} className="aspect-[16/10] rounded-[32px]" priority sizes="(min-width: 768px) 55vw, 100vw" />
          {first.isDemo ? <DemoBadge label="Demo" className="absolute left-4 top-4" /> : null}
        </div>
        <div>
          <p className="text-sm text-ink-soft">{t("published", { date: formatDate(first.publishedAt, locale) })}</p>
          <h2 className="mt-2 text-3xl font-bold leading-tight tracking-tight group-hover:underline">{tx(first.title, locale)}</h2>
          <p className="mt-3 leading-relaxed text-ink-soft">{tx(first.lead, locale)}</p>
        </div>
      </Link>
      <ul className="mt-14 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {rest.map((a) => (
          <li key={a.id}>
            <Link href={`/features/${a.slug}`} className="group block">
              <Media image={a.image} locale={locale} className="aspect-[4/3] rounded-3xl" sizes="(min-width: 1024px) 25vw, 50vw" />
              <h2 className="mt-3 text-lg font-bold leading-snug group-hover:underline">{tx(a.title, locale)}</h2>
              <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{tx(a.lead, locale)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
