import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import type { Locale } from "@/i18n/locales";
import { getRestaurant } from "@/lib/data";
import { tx } from "@/lib/l10n";
import { formsConfigured } from "@/lib/server/config";
import { alternates } from "@/lib/site";

const topics = ["general", "correction", "creator", "partnership", "media", "other"] as const;

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "pages" });
  return { title: t("contactTitle"), description: t("contactLead"), alternates: alternates("/contact", locale) };
}

export default async function ContactPage({ params, searchParams }: PageProps<"/[locale]/contact">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const sp = await searchParams;
  const t = await getTranslations({ locale, namespace: "pages" });
  const topic = typeof sp.topic === "string" && (topics as readonly string[]).includes(sp.topic) ? sp.topic : "";
  const restaurant = typeof sp.restaurant === "string" ? getRestaurant(sp.restaurant) : undefined;
  const restaurantLabel = restaurant ? `${tx(restaurant.name, locale)} (${restaurant.slug})` : undefined;
  return (
    <div className="container-page max-w-3xl pt-6">
      <Breadcrumbs locale={locale} items={[{ label: t("contactTitle") }]} />
      <h1 className="mt-8 text-3xl font-bold tracking-tight md:text-4xl">{t("contactTitle")}</h1>
      <p className="mt-3 text-ink-soft">{t("contactLead")}</p>
      {restaurantLabel ? (
        <p className="mt-6 rounded-xl bg-cream-200 px-4 py-3 text-sm">
          <span className="font-semibold">{t("restaurantRef")}：</span>
          {restaurantLabel}
        </p>
      ) : null}
      <div className="mt-6 rounded-3xl border border-line bg-white p-6 md:p-8">
        <InquiryForm
          kind="contact"
          configured={formsConfigured()}
          defaults={{ topic, storeName: restaurantLabel }}
          fields={[
            { name: "topic", required: true, label: t("topicLabel"), options: topics.map((v) => ({ value: v, label: t(`topics.${v}`) })), wide: true },
            { name: "contactName", required: true, autoComplete: "name" },
            { name: "email", required: true, type: "email", autoComplete: "email" },
            { name: "organization", autoComplete: "organization", wide: true },
            { name: "message", required: true },
          ]}
        />
      </div>
    </div>
  );
}
