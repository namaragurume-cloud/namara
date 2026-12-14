import { Languages } from "lucide-react";
import { useTranslations } from "next-intl";
import { localeLabels, type Locale } from "@/i18n/locales";
import type { Picked } from "@/lib/l10n";
import type { TranslationStatus } from "@/lib/types";

/** 翻訳が未登録（原文表示）または未確認のときに注記を出す */
export function TranslationNote({ picked, locale, status }: { picked: Picked; locale: Locale; status?: TranslationStatus }) {
  const t = useTranslations("restaurant");
  if (picked.isFallback) {
    return (
      <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-ink-soft">
        <Languages size={13} aria-hidden /> {t("translationFallback", { lang: localeLabels[picked.lang].native })}
      </p>
    );
  }
  if (locale !== "ja" && status?.[locale as Exclude<Locale, "ja">] === "unreviewed") {
    return (
      <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-ink-soft">
        <Languages size={13} aria-hidden /> {t("machineTranslation")}
      </p>
    );
  }
  return null;
}
