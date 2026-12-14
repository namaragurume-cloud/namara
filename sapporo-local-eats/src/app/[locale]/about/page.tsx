import type { Metadata } from "next";
import { ArrowRight, Building2, Store } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ShareBox } from "@/components/forms/ShareBox";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { buttonClass } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { about } from "@/content/pages";
import { tx } from "@/lib/l10n";
import { alternates, siteUrl } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  return { title: tx(about.title, locale), description: tx(about.lead, locale), alternates: alternates("/about", locale) };
}

/** サービス紹介（自治体・観光関係者への説明にも使えるページ） */
export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "pages" });
  const nf = new Intl.NumberFormat(locale);
  return (
    <div className="pb-8">
      <div className="container-page pt-6">
        <Breadcrumbs locale={locale} items={[{ label: tx(about.title, locale) }]} />
        <header className="mt-8 max-w-3xl">
          <p className="eyebrow">{t("aboutEyebrow")}</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-5xl">{tx(about.title, locale)}</h1>
          <p className="mt-5 text-lg leading-relaxed text-ink-soft">{tx(about.lead, locale)}</p>
        </header>
      </div>

      <div className="container-page mt-14 grid gap-x-12 gap-y-14 md:grid-cols-2">
        {about.sections.map((s, i) => (
          <section key={s.id} id={s.id} aria-labelledby={`h-${s.id}`} className="border-t border-line pt-6">
            <p className="font-mono text-sm text-terra-600">{String(i + 1).padStart(2, "0")}</p>
            <h2 id={`h-${s.id}`} className="mt-1 text-xl font-bold md:text-2xl">{tx(s.title, locale)}</h2>
            <p className="mt-3 leading-relaxed text-ink-soft">{tx(s.body, locale)}</p>
            {s.points?.length ? (
              <ul className="mt-4 space-y-2">
                {s.points.map((p, j) => (
                  <li key={j} className="flex gap-2.5 text-[15px]">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-forest" aria-hidden />
                    {tx(p, locale)}
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}
      </div>

      <section aria-labelledby="h-collab" className="mt-20 bg-forest py-14 text-white">
        <div className="container-page">
          <h2 id="h-collab" className="text-2xl font-bold md:text-3xl">{t("collabTitle")}</h2>
          <p className="mt-3 max-w-2xl text-white/80">{t("collabLead")}</p>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <Link href="/for-partners" className="group flex items-center gap-4 rounded-2xl bg-white/10 p-5 hover:bg-white/15">
              <Building2 aria-hidden />
              <span className="flex-1 font-semibold">{t("toPartners")}</span>
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
            <Link href="/for-restaurants" className="group flex items-center gap-4 rounded-2xl bg-white/10 p-5 hover:bg-white/15">
              <Store aria-hidden />
              <span className="flex-1 font-semibold">{t("toRestaurants")}</span>
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="h-targets" className="container-page mt-16">
        <h2 id="h-targets" className="text-2xl font-bold">{tx(about.targetsTitle, locale)}</h2>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-left text-[15px]">
            <caption className="sr-only">{tx(about.targetsTitle, locale)}</caption>
            <thead>
              <tr className="border-b border-line text-sm text-ink-soft">
                <th scope="col" className="py-3 pr-4 font-semibold"></th>
                <th scope="col" className="py-3 pr-4 font-semibold">{tx(about.targetsCols.stores, locale)}</th>
                <th scope="col" className="py-3 pr-4 font-semibold">{tx(about.targetsCols.users, locale)}</th>
                <th scope="col" className="py-3 font-semibold">{tx(about.targetsCols.partners, locale)}</th>
              </tr>
            </thead>
            <tbody>
              {about.targets.map((row, i) => (
                <tr key={i} className="border-b border-line">
                  <th scope="row" className="py-3 pr-4 font-semibold">{tx(row.period, locale)}</th>
                  <td className="py-3 pr-4 tabular-nums">{nf.format(row.stores)}</td>
                  <td className="py-3 pr-4 tabular-nums">{nf.format(row.users)}</td>
                  <td className="py-3 tabular-nums">{nf.format(row.partners)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 rounded-xl bg-terra-50 px-4 py-3 text-sm font-semibold text-ink">{tx(about.targetsNote, locale)}</p>
      </section>

      <section className="container-page mt-16">
        <ShareBox url={`${siteUrl()}/${locale}`} path={`/${locale}`} title="SAPPORO LOCAL EATS" />
      </section>

      <div className="container-page mt-16">
      <section aria-labelledby="h-contact" className="flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-line bg-white p-8">
        <div className="max-w-xl">
          <h2 id="h-contact" className="text-xl font-bold">{t("contactCta")}</h2>
          <p className="mt-2 text-ink-soft">{t("contactCtaLead")}</p>
        </div>
        <Link href="/contact?topic=partnership" className={buttonClass("primary", "lg")}>{t("contactCta")}</Link>
      </section>
      </div>

      <p className="container-page mt-10 text-sm text-ink-soft">{tx(about.notEndorsed, locale)}</p>
    </div>
  );
}
