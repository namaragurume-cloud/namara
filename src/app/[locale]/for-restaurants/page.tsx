import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import type { Locale } from "@/i18n/locales";
import { forRestaurants } from "@/content/pages";
import { tx } from "@/lib/l10n";
import { formsConfigured } from "@/lib/server/config";
import { alternates } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/for-restaurants">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  return { title: tx(forRestaurants.title, locale), description: tx(forRestaurants.lead, locale), alternates: alternates("/for-restaurants", locale) };
}

export default async function ForRestaurantsPage({ params }: PageProps<"/[locale]/for-restaurants">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "pages" });
  return (
    <div className="container-page pt-6">
      <Breadcrumbs locale={locale} items={[{ label: tx(forRestaurants.title, locale) }]} />
      <header className="mt-8 max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{tx(forRestaurants.title, locale)}</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">{tx(forRestaurants.lead, locale)}</p>
      </header>

      <section aria-labelledby="h-benefits" className="mt-12">
        <h2 id="h-benefits" className="text-2xl font-bold">{t("benefitsTitle")}</h2>
        <ul className="mt-6 grid gap-x-10 gap-y-6 md:grid-cols-2">
          {forRestaurants.benefits.map((b, i) => (
            <li key={i} className="flex gap-3 border-t border-line pt-5">
              <CheckCircle2 className="mt-0.5 shrink-0 text-forest" aria-hidden />
              <div>
                <h3 className="font-bold">{tx(b.title, locale)}</h3>
                <p className="mt-1 text-[15px] text-ink-soft">{tx(b.body, locale)}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="form" aria-labelledby="h-form" className="mt-14 max-w-3xl scroll-mt-24">
        <h2 id="h-form" className="text-2xl font-bold">{t("listingFormTitle")}</h2>
        <p className="mt-2 text-ink-soft">{t("listingFormLead")}</p>
        <div className="mt-6 rounded-3xl border border-line bg-white p-6 md:p-8">
          <InquiryForm
            kind="listing"
            configured={formsConfigured()}
            fields={[
              { name: "companyName", autoComplete: "organization" },
              { name: "storeName", required: true },
              { name: "contactName", required: true, autoComplete: "name" },
              { name: "email", required: true, type: "email", autoComplete: "email" },
              { name: "phone", required: true, type: "tel", autoComplete: "tel" },
              { name: "groupCapacity", required: true, type: "number" },
              { name: "address", required: true, autoComplete: "street-address", wide: true },
              { name: "website", type: "url", autoComplete: "url", wide: true },
              { name: "message", required: true },
            ]}
          />
        </div>
      </section>
    </div>
  );
}
