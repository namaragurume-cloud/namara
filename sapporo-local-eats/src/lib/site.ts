import type { Locale } from "@/i18n/locales";
import { locales, localeLabels } from "@/i18n/locales";

export const site = {
  name: "SAPPORO LOCAL EATS",
  nameJa: "サッポロローカルイーツ",
  taglineEn: "Eat Local. Enjoy Together.",
  taglineJa: "地元のおいしいを、みんなで楽しもう。",
  operator: "株式会社NorthPleasure",
  operatorEn: "NorthPleasure Inc.",
  contentPartner: "なまらグルメ",
};

export function siteUrl(): string {
  const url = process.env.NEXT_PUBLIC_SLE_SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
  return url.replace(/\/$/, "");
}

/** 正式公開までは noindex（NEXT_PUBLIC_SLE_ALLOW_INDEXING=true で解除） */
export const allowIndexing = () => process.env.NEXT_PUBLIC_SLE_ALLOW_INDEXING === "true";

/** 各言語のURL（hreflang 用） */
export function alternates(path: string, locale: Locale) {
  const clean = path === "/" ? "" : path;
  const languages: Record<string, string> = {};
  for (const l of locales) languages[localeLabels[l].hreflang] = `${siteUrl()}/${l}${clean}`;
  languages["x-default"] = `${siteUrl()}/en${clean}`;
  return { canonical: `${siteUrl()}/${locale}${clean}`, languages };
}
