import { defineRouting } from "next-intl/routing";
import { defaultLocale, locales } from "./locales";

export const routing = defineRouting({
  locales,
  defaultLocale,
  // すべての言語で /ja/... のように言語別URLにする
  localePrefix: "always",
  // ブラウザの言語設定（Accept-Language）で初期言語を決め、選んだ言語は Cookie に保存する
  localeDetection: true,
  localeCookie: { maxAge: 60 * 60 * 24 * 365 },
  // hreflang はページの metadata で出力するため Link ヘッダーは出さない
  alternateLinks: false,
});
