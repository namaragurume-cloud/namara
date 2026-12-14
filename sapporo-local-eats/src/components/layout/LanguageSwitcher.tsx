"use client";

import { Check, Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { localeLabels, locales, type Locale } from "@/i18n/locales";
import { track } from "@/lib/analytics-client";
import { cn } from "@/lib/format";

/** 言語切り替え：現在のページと検索条件（クエリ）を維持したまま言語を変える */
export function LanguageSwitcher({ compact }: { compact?: boolean }) {
  const t = useTranslations("nav");
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function change(next: Locale) {
    setOpen(false);
    if (next === locale) return;
    track("language_switch", { from: locale, to: next });
    const query = searchParams.toString();
    startTransition(() => {
      router.replace(`${pathname}${query ? `?${query}` : ""}`, { locale: next, scroll: false });
    });
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t("language")}: ${localeLabels[locale].native}`}
        className={cn("inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-ink hover:bg-ink/5", pending && "opacity-60")}
      >
        <Globe size={18} aria-hidden />
        <span className={compact ? "sr-only sm:not-sr-only" : undefined}>{localeLabels[locale].native}</span>
      </button>
      {open ? (
        <ul role="listbox" aria-label={t("language")} className="absolute right-0 top-12 z-50 w-48 overflow-hidden rounded-2xl border border-line bg-white py-1.5 shadow-lift">
          {locales.map((l) => (
            <li key={l} role="option" aria-selected={l === locale}>
              <button type="button" lang={l} onClick={() => change(l)} className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm hover:bg-cream">
                <span>{localeLabels[l].native}</span>
                {l === locale ? <Check size={16} className="text-forest" aria-hidden /> : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
