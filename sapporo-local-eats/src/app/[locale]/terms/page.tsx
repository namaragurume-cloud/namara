import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { LegalDoc } from "@/components/legal/LegalDoc";
import type { Locale } from "@/i18n/locales";
import { legal } from "@/content/pages";
import { tx } from "@/lib/l10n";
import { alternates } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/terms">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  return { title: tx(legal.terms.title, locale), alternates: alternates("/terms", locale) };
}

export default async function TermsPage({ params }: PageProps<"/[locale]/terms">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  return <LegalDoc locale={locale} doc={legal.terms} />;
}
