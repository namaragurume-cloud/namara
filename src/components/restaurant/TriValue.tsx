import { Check, HelpCircle, Minus } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Tri } from "@/lib/types";

/** 対応・非対応・要確認を、色とアイコンと文字で区別して表示する */
export function TriValue({ value, yesLabel, noLabel }: { value: Tri; yesLabel?: string; noLabel?: string }) {
  const t = useTranslations("tri");
  if (value === "yes")
    return (
      <span className="inline-flex items-center gap-1 font-semibold text-ok">
        <Check size={15} aria-hidden /> {yesLabel ?? t("yes")}
      </span>
    );
  if (value === "no")
    return (
      <span className="inline-flex items-center gap-1 text-ink-soft">
        <Minus size={15} aria-hidden /> {noLabel ?? t("no")}
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[13px] font-semibold text-warn">
      <HelpCircle size={14} aria-hidden /> {t("unknown")}
    </span>
  );
}
