import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import type { Locale } from "@/i18n/locales";
import { about, company } from "@/content/pages";
import { tx } from "@/lib/l10n";
import { alternates } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/company">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "pages" });
  return { title: t("companyTitle"), alternates: alternates("/company", locale) };
}

export default async function CompanyPage({ params }: PageProps<"/[locale]/company">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "pages" });
  return (
    <div className="container-page max-w-3xl pt-6">
      <Breadcrumbs locale={locale} items={[{ label: t("companyTitle") }]} />
      <h1 className="mt-8 text-3xl font-bold tracking-tight md:text-4xl">{t("companyTitle")}</h1>
      <dl className="mt-8 divide-y divide-line rounded-2xl border border-line bg-white">
        {company.rows.map(([k, v], i) => (
          <div key={i} className="grid gap-1 px-5 py-4 sm:grid-cols-[12rem_1fr]">
            <dt className="text-sm font-semibold text-ink-soft">{tx(k, locale)}</dt>
            <dd>{tx(v, locale)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-8 text-sm text-ink-soft">{tx(about.notEndorsed, locale)}</p>
    </div>
  );
}
