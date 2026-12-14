"use client";

import { CheckCircle2, CircleAlert, HelpCircle, Minus, Plus, XCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import type { GroupSettings } from "@/lib/types";
import { cn } from "@/lib/format";
import { partyFit } from "./GroupCapacity";

/** 「自分たちの人数で座れるか」をその場で確認できるツール */
export function PartyFitChecker({ group }: { group: GroupSettings }) {
  const t = useTranslations("restaurant");
  const sp = useSearchParams();
  const initial = Number(sp.get("party")) || 8;
  const [party, setParty] = useState(Math.min(Math.max(initial, 1), 60));
  const fit = partyFit(group, party);
  const msg =
    fit === "all"
      ? t("fitAll", { count: party })
      : fit === "room"
        ? t("fitRoom", { count: party })
        : fit === "split"
          ? t("fitSplit", { count: party, table: group.maxSameTable ?? 0 })
          : fit === "over"
            ? t("fitNo", { count: party, max: group.maxGroup ?? 0 })
            : t("fitUnknown", { count: party });
  const Icon = fit === "all" || fit === "room" ? CheckCircle2 : fit === "split" ? CircleAlert : fit === "over" ? XCircle : HelpCircle;
  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-forest/15">
      <div className="flex items-center justify-between gap-3">
        <span id="fit-label" className="text-sm font-semibold">{t("checkYourParty")}</span>
        <div className="flex items-center gap-2" role="group" aria-labelledby="fit-label">
          <button type="button" onClick={() => setParty((p) => Math.max(1, p - 1))} className="flex h-9 w-9 items-center justify-center rounded-full border border-forest/25 text-forest" aria-label="−1">
            <Minus size={16} />
          </button>
          <output className="w-14 text-center text-xl font-extrabold text-forest" aria-live="polite">
            {party}
          </output>
          <button type="button" onClick={() => setParty((p) => Math.min(200, p + 1))} className="flex h-9 w-9 items-center justify-center rounded-full border border-forest/25 text-forest" aria-label="+1">
            <Plus size={16} />
          </button>
        </div>
      </div>
      <p className={cn("mt-3 flex items-start gap-2 text-[15px] font-semibold leading-snug", fit === "all" || fit === "room" ? "text-ok" : fit === "over" ? "text-red-700" : "text-warn")} aria-live="polite">
        <Icon size={19} className="mt-0.5 shrink-0" aria-hidden />
        {msg}
      </p>
    </div>
  );
}
