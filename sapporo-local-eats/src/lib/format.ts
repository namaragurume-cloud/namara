import type { Locale } from "@/i18n/locales";

const intlLocale: Record<Locale, string> = { ja: "ja-JP", en: "en-US", ko: "ko-KR", "zh-TW": "zh-TW", "zh-CN": "zh-CN" };

export function yen(value: number, locale: Locale): string {
  return new Intl.NumberFormat(intlLocale[locale], { style: "currency", currency: "JPY", maximumFractionDigits: 0 }).format(value);
}

export function yenRange(min: number, max: number, locale: Locale): string {
  return `${yen(min, locale)} – ${yen(max, locale)}`;
}

export function formatDate(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale[locale], { year: "numeric", month: "short", day: "numeric" }).format(new Date(`${iso}T00:00:00+09:00`));
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}
