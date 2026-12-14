import type { Metadata, Viewport } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { DemoBanner } from "@/components/layout/DemoBanner";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { routing } from "@/i18n/routing";
import { localeLabels, type Locale } from "@/i18n/locales";
import { alternates, allowIndexing, site, siteUrl } from "@/lib/site";
import { fontClasses } from "./fonts";
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${site.name} | ${t("home")}`, template: `%s | ${site.name}` },
    description: t("description"),
    applicationName: site.name,
    alternates: alternates("/", locale),
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: localeLabels[locale].og,
      title: `${site.name} — ${site.taglineEn}`,
      description: t("description"),
    },
    twitter: { card: "summary_large_image" },
    robots: allowIndexing() ? { index: true, follow: true } : { index: false, follow: false },
  };
}

export const viewport: Viewport = { themeColor: "#214D3D", width: "device-width", initialScale: 1 };

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "nav" });
  return (
    <html lang={localeLabels[locale as Locale].hreflang} className={fontClasses(locale as Locale)}>
      <body className="min-h-dvh">
        <NextIntlClientProvider>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:shadow-lift">
            {t("skip")}
          </a>
          <DemoBanner locale={locale as Locale} />
          <Header />
          <main id="main">{children}</main>
          <Footer locale={locale as Locale} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
