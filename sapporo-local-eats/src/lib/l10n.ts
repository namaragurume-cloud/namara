import { fallbackChain, type Locale } from "@/i18n/locales";
import type { LText } from "./types";

export type Picked = { text: string; lang: Locale; isFallback: boolean };

/** 多言語テキストから表示する言語を選ぶ。未登録の場合はフォールバック先の言語で返す */
export function pick(text: LText, locale: Locale): Picked {
  for (const lang of fallbackChain[locale]) {
    const value = text[lang as keyof LText];
    if (value) return { text: value, lang, isFallback: lang !== locale };
  }
  return { text: text.ja, lang: "ja", isFallback: locale !== "ja" };
}

/** 文字列だけ欲しいとき */
export function tx(text: LText, locale: Locale): string {
  return pick(text, locale).text;
}
