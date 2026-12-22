import type { MetadataRoute } from "next";
import { allowIndexing, siteUrl } from "@/lib/site";

/** プレビュー中は全体をクロール拒否。NEXT_PUBLIC_SLE_ALLOW_INDEXING=true で公開に切り替え */
export default function robots(): MetadataRoute.Robots {
  if (!allowIndexing()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/*/search", "/*/favorites"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
