import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { ShareBox } from "@/components/forms/ShareBox";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import type { Locale } from "@/i18n/locales";
import { about, partners } from "@/content/pages";
import { tx } from "@/lib/l10n";
import { formsConfigured } from "@/lib/server/config";
import { alternates, siteUrl } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/for-partners">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  return { title: tx(partners.title, locale), description: tx(partners.lead, locale), alternates: alternates("/for-partners", locale) };
}

export default async function ForPartnersPage({ params }: PageProps<"/[locale]/for-partners">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "pages" });
  const tf = await getTranslations({ locale, namespace: "forms" });
  const orgTypes = ["hotel", "agency", "tourism", "government", "media", "other"].map((v) => ({ value: v, label: tf(`orgTypes.${v}`) }));
  return (
    <div className="container-page pt-6">
      <Breadcrumbs locale={locale} items={[{ label: tx(partners.title, locale) }]} />
      <header className="mt-8 max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{tx(partners.title, locale)}</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">{tx(partners.lead, locale)}</p>
      </header>

      <section aria-labelledby="h-steps" className="mt-12">
        <h2 id="h-steps" className="text-2xl font-bold">{t("stepsTitle")}</h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-3">
          {partners.steps.map((s, i) => (
            <li key={s.id} className="rounded-2xl border border-line bg-white p-6">
              <span className="grid size-9 place-items-center rounded-full bg-forest font-bold text-white">{i + 1}</span>
              <h3 className="mt-4 text-lg font-bold">{tx(s.title, locale)}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{tx(s.body, locale)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12">
        <ShareBox url={`${siteUrl()}/${locale}`} path={`/${locale}`} title="SAPPORO LOCAL EATS" />
      </section>

      <section aria-labelledby="h-form" className="mt-14 max-w-3xl">
        <h2 id="h-form" className="text-2xl font-bold">{t("partnerFormTitle")}</h2>
        <div className="mt-6 rounded-3xl border border-line bg-white p-6 md:p-8">
          <InquiryForm
            kind="partner"
            configured={formsConfigured()}
            fields={[
              { name: "organization", required: true, autoComplete: "organization" },
              { name: "orgType", required: true, options: orgTypes },
              { name: "contactName", required: true, autoComplete: "name" },
              { name: "email", required: true, type: "email", autoComplete: "email" },
              { name: "phone", type: "tel", autoComplete: "tel" },
              { name: "message", required: true },
            ]}
          />
        </div>
      </section>
      <p className="mt-10 text-sm text-ink-soft">{tx(about.notEndorsed, locale)}</p>
    </div>
  );
}
