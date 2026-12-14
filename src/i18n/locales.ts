/** 対応言語。追加する場合はここと messages/*.json、fonts を更新する */
export const locales = ["ja", "en", "ko", "zh-TW", "zh-CN"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "ja";

export const localeLabels: Record<Locale, { native: string; short: string; hreflang: string; og: string }> = {
  ja: { native: "日本語", short: "JA", hreflang: "ja", og: "ja_JP" },
  en: { native: "English", short: "EN", hreflang: "en", og: "en_US" },
  ko: { native: "한국어", short: "KO", hreflang: "ko", og: "ko_KR" },
  "zh-TW": { native: "繁體中文", short: "繁", hreflang: "zh-Hant", og: "zh_TW" },
  "zh-CN": { native: "简体中文", short: "简", hreflang: "zh-Hans", og: "zh_CN" },
};

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/**
 * 翻訳が未登録のときに順に試す言語。
 * 日本語以外の利用者には英語の方が読みやすいため、英語→日本語（原文）の順にフォールバックする。
 */
export const fallbackChain: Record<Locale, Locale[]> = {
  ja: ["ja"],
  en: ["en", "ja"],
  ko: ["ko", "en", "ja"],
  "zh-TW": ["zh-TW", "zh-CN", "en", "ja"],
  "zh-CN": ["zh-CN", "zh-TW", "en", "ja"],
};
