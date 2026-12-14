import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { JsonLd } from "@/components/ui/JsonLd";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { faqs } from "@/content/pages";
import { tx } from "@/lib/l10n";
import { alternates } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/faq">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "pages" });
  return { title: t("faqTitle"), description: t("faqLead"), alternates: alternates("/faq", locale) };
}

export default async function FaqPage({ params }: PageProps<"/[locale]/faq">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "pages" });
  return (
    <div className="container-page max-w-3xl pt-6">
      <Breadcrumbs locale={locale} items={[{ label: t("faqTitle") }]} />
      <h1 className="mt-8 text-3xl font-bold tracking-tight md:text-4xl">{t("faqTitle")}</h1>
      <p className="mt-3 text-ink-soft">{t("faqLead")}</p>
      {faqs.map((g, gi) => (
        <section key={gi} className="mt-10" aria-labelledby={`faq-g${gi}`}>
          <h2 id={`faq-g${gi}`} className="text-xl font-bold">{tx(g.group, locale)}</h2>
          <div className="mt-4 divide-y divide-line rounded-2xl border border-line bg-white">
            {g.items.map((f, i) => (
              <details key={i} id={f.id} className="group scroll-mt-24 px-5" open={f.id === "demo"}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold [&::-webkit-details-marker]:hidden">
                  {tx(f.q, locale)}
                  <ChevronDown size={18} className="shrink-0 transition-transform group-open:rotate-180" aria-hidden />
                </summary>
                <p className="pb-5 leading-relaxed text-ink-soft">{tx(f.a, locale)}</p>
              </details>
            ))}
          </div>
        </section>
      ))}
      <p className="mt-10 text-sm">
        <Link href="/contact" className="font-semibold text-forest underline">{t("faqMore")}</Link>
      </p>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.flatMap((g) => g.items).map((f) => ({ "@type": "Question", name: tx(f.q, locale), acceptedAnswer: { "@type": "Answer", text: tx(f.a, locale) } })),
        }}
      />
    </div>
  );
}
