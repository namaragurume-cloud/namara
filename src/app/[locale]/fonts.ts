import { Inter, Noto_Sans_JP, Noto_Sans_KR, Noto_Sans_SC, Noto_Sans_TC } from "next/font/google";
import type { Locale } from "@/i18n/locales";

// 英数字は Inter、各言語の文字はそれぞれの Noto Sans で表示する
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jp = Noto_Sans_JP({ subsets: ["latin"], variable: "--font-cjk", display: "swap", preload: false });
const kr = Noto_Sans_KR({ subsets: ["latin"], variable: "--font-cjk", display: "swap", preload: false });
const tc = Noto_Sans_TC({ subsets: ["latin"], variable: "--font-cjk", display: "swap", preload: false });
const sc = Noto_Sans_SC({ subsets: ["latin"], variable: "--font-cjk", display: "swap", preload: false });

const cjk: Record<Locale, string> = { ja: jp.variable, en: jp.variable, ko: kr.variable, "zh-TW": tc.variable, "zh-CN": sc.variable };

export function fontClasses(locale: Locale) {
  return `${inter.variable} ${cjk[locale]}`;
}
