import type { MetadataRoute } from "next";
import { locales, localeLabels } from "@/i18n/locales";
import { getAreas, getArticles, getCreators, getCuisines, getRestaurants } from "@/lib/data";
import { siteUrl } from "@/lib/site";

const staticPaths = ["", "/search", "/areas", "/cuisines", "/features", "/creators", "/about", "/for-partners", "/for-restaurants", "/faq", "/contact", "/company", "/privacy", "/terms"];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const paths = [
    ...staticPaths,
    ...getRestaurants().map((r) => `/restaurants/${r.slug}`),
    ...getAreas().map((a) => `/areas/${a.slug}`),
    ...getCuisines().map((c) => `/cuisines/${c.slug}`),
    ...getArticles().map((a) => `/features/${a.slug}`),
    ...getCreators().map((c) => `/creators/${c.slug}`),
  ];
  return paths.flatMap((p) =>
    locales.map((l) => ({
      url: `${base}/${l}${p}`,
      alternates: { languages: Object.fromEntries(locales.map((x) => [localeLabels[x].hreflang, `${base}/${x}${p}`])) },
    })),
  );
}
