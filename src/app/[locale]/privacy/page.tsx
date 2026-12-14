import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { LegalDoc } from "@/components/legal/LegalDoc";
import type { Locale } from "@/i18n/locales";
import { legal } from "@/content/pages";
import { tx } from "@/lib/l10n";
import { alternates } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/privacy">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  return { title: tx(legal.privacy.title, locale), alternates: alternates("/privacy", locale) };
}

export default async function PrivacyPage({ params }: PageProps<"/[locale]/privacy">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  return <LegalDoc locale={locale} doc={legal.privacy} />;
}
