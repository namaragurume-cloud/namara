import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import type { Locale } from "@/i18n/locales";
import type { LText } from "@/lib/types";
import { pick, tx } from "@/lib/l10n";
import { formatDate } from "@/lib/format";

/** プライバシーポリシー・利用規約（日本語版が正本。英語以外は英語版を表示） */
export async function LegalDoc({ locale, doc }: { locale: Locale; doc: { title: LText; updated: string; body: [LText, LText][] } }) {
  const t = await getTranslations({ locale, namespace: "pages" });
  const docLocale: Locale = locale === "ja" ? "ja" : "en";
  return (
    <div className="container-page max-w-3xl pt-6">
      <Breadcrumbs locale={locale} items={[{ label: tx(doc.title, locale) }]} />
      <h1 className="mt-8 text-3xl font-bold tracking-tight md:text-4xl">{tx(doc.title, locale)}</h1>
      <p className="mt-2 text-sm text-ink-soft">{t("updated", { date: formatDate(doc.updated, locale) })}</p>
      <p className="mt-4 rounded-xl bg-cream-200 px-4 py-3 text-sm">
        {t("legalLangNote")} {t("draftNote")}
      </p>
      <div lang={pick(doc.title, docLocale).lang} className="mt-8 space-y-8">
        {doc.body.map(([h, b], i) => (
          <section key={i}>
            <h2 className="text-lg font-bold">{tx(h, docLocale)}</h2>
            <p className="mt-2 leading-relaxed text-ink-soft">{tx(b, docLocale)}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
