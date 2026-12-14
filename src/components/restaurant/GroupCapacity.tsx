import { CheckCircle2, CircleAlert, DoorClosed, LayoutGrid, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import type { GroupSettings } from "@/lib/types";
import { cn } from "@/lib/format";

/** 人数に対する席の状況 */
export type PartyFit = "all" | "room" | "split" | "over" | "unknown";

export function partyFit(g: GroupSettings, party: number): PartyFit {
  if (g.maxGroup === null) return "unknown";
  if (party > g.maxGroup) return "over";
  if (g.maxSameTable !== null && party <= g.maxSameTable) return "all";
  if (g.privateRoom === "yes" && g.privateRoomCapacity && party >= g.privateRoomCapacity.min && party <= g.privateRoomCapacity.max) return "room";
  if (g.maxSameTable === null) return "unknown";
  return "split";
}

/** 検索結果カード用：グループ対応人数を最も目立つ形で表示する */
export function GroupCapacity({ group, party, className }: { group: GroupSettings; party?: number; className?: string }) {
  const t = useTranslations("card");
  const fit = party && party > 1 ? partyFit(group, party) : null;
  return (
    <div className={cn("rounded-2xl border border-forest/15 bg-forest-50/70 p-3", className)}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-forest text-white">
            <Users size={17} aria-hidden />
          </span>
          <div className="leading-tight">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-forest/80">{t("groupLabel")}</p>
            {group.maxGroup !== null ? (
              <p className="text-lg font-extrabold text-forest">{t("maxGroup", { count: group.maxGroup })}</p>
            ) : (
              <p className="text-sm font-bold text-warn">{t("groupUnknown")}</p>
            )}
          </div>
        </div>
        <ul className="flex flex-wrap gap-1.5 text-xs font-medium text-ink">
          {group.maxSameTable !== null ? (
            <li className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 ring-1 ring-forest/10">
              <LayoutGrid size={12} className="text-forest" aria-hidden />
              {t("sameTableShort", { count: group.maxSameTable })}
            </li>
          ) : null}
          <li className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 ring-1 ring-forest/10">
            <DoorClosed size={12} className="text-forest" aria-hidden />
            {group.privateRoom === "yes"
              ? group.privateRoomCapacity
                ? t("privateRoom", { min: group.privateRoomCapacity.min, max: group.privateRoomCapacity.max })
                : t("privateRoomYes")
              : group.privateRoom === "no"
                ? t("noPrivateRoom")
                : `${t("privateRoomYes")}?`}
          </li>
          {group.fullBuyout === "yes" ? <li className="inline-flex items-center rounded-full bg-white px-2.5 py-1 ring-1 ring-forest/10">{t("buyout")}</li> : null}
        </ul>
      </div>
      {fit && party ? (
        <p className={cn("mt-2 flex items-center gap-1.5 text-[13px] font-semibold", fit === "all" || fit === "room" ? "text-ok" : "text-warn")}>
          {fit === "all" || fit === "room" ? <CheckCircle2 size={15} aria-hidden /> : <CircleAlert size={15} aria-hidden />}
          {fit === "all" ? t("fitsAll", { count: party }) : fit === "room" ? `${t("privateRoomYes")}: ${party}` : fit === "split" ? t("splitTables", { count: party }) : t("groupUnknown")}
        </p>
      ) : null}
    </div>
  );
}
