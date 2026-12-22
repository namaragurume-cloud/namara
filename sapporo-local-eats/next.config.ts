import path from "node:path";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // 現在地は「現在地を表示」ボタンを押したときだけ利用する
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
];

const nextConfig: NextConfig = {
  // 親ディレクトリ（MIRATSUMU サイト）とは独立したアプリとしてビルドする
  turbopack: { root: path.join(__dirname) },
  // ロケールがルートのレイアウトになっているため、どのルートにも一致しないURLは global-not-found で返す
  experimental: { globalNotFound: true },
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    const headers = [...securityHeaders];
    // 正式公開まではプレビューを検索エンジンに登録しない（NEXT_PUBLIC_SLE_ALLOW_INDEXING=true で解除）
    if (process.env.NEXT_PUBLIC_SLE_ALLOW_INDEXING !== "true") {
      headers.push({ key: "X-Robots-Tag", value: "noindex, nofollow" });
    }
    return [{ source: "/:path*", headers }];
  },
};

export default withNextIntl(nextConfig);
