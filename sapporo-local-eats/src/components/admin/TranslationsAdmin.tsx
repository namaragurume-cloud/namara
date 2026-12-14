"use client";

import Link from "next/link";
import { useState } from "react";
import { localeLabels } from "@/i18n/locales";
import type { EntityType } from "@/lib/admin-entities";
import { patchEntity, saveRestaurant, targetLocales, translationState, useAdminRestaurants, type TState } from "@/lib/admin-store";
import { useEntityRows } from "./EntityAdmin";
import { PageTitle, StateChip, btn, inputCls, stateLabel } from "./ui";

type Row = { key: string; kind: string; label: string; states: Record<string, TState>; edit?: string; markReviewed: (l: (typeof targetLocales)[number]) => void };

const kindLabel: Record<EntityType | "restaurants", string> = { restaurants: "店舗", areas: "エリア", cuisines: "料理ジャンル", creators: "発信者", articles: "特集記事" };

export function TranslationsAdmin() {
  const stores = useAdminRestaurants();
  const areas = useEntityRows("areas");
  const cuisines = useEntityRows("cuisines");
  const creators = useEntityRows("creators");
  const articles = useEntityRows("articles");
  const [kind, setKind] = useState<string>("all");
  const [only, setOnly] = useState<TState | "all">("all");

  const rows: Row[] = [
    ...stores.map((r) => ({
      key: `restaurants:${r.id}`,
      kind: "restaurants",
      label: r.name.ja,
      states: Object.fromEntries(targetLocales.map((l) => [l, translationState(r.description, r.translationStatus, l)])),
      edit: `/admin/restaurants/${r.id}`,
      markReviewed: (l: (typeof targetLocales)[number]) => saveRestaurant({ ...r, translationStatus: { ...r.translationStatus, [l]: "reviewed" } }),
    })),
    ...(Object.entries({ areas, cuisines, creators, articles }) as [EntityType, ReturnType<typeof useEntityRows>][]).flatMap(([type, list]) =>
      list.map((e) => ({
        key: `${type}:${e.id}`,
        kind: type,
        label: e.name.ja,
        states: Object.fromEntries(targetLocales.map((l) => [l, translationState(e.body, e.status, l)])),
        edit: `/admin/${type}`,
        markReviewed: (l: (typeof targetLocales)[number]) => patchEntity(`${type}:${e.id}`, { status: { ...e.status, [l]: "reviewed" } }),
      })),
    ),
  ];
  const shown = rows.filter((r) => (kind === "all" || r.kind === kind) && (only === "all" || Object.values(r.states).includes(only)));

  return (
    <div>
      <PageTitle title="翻訳管理" lead="原文（日本語）に対する各言語の状態です。「未確認」は自動翻訳など人の確認がない翻訳、「未登録」は原文などで代替表示されている状態です。" />
      <div className="mb-4 flex flex-wrap gap-3">
        <select className={`${inputCls} w-auto`} value={kind} onChange={(e) => setKind(e.target.value)} aria-label="種類">
          <option value="all">すべての種類</option>
          {Object.entries(kindLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select className={`${inputCls} w-auto`} value={only} onChange={(e) => setOnly(e.target.value as TState | "all")} aria-label="状態">
          <option value="all">すべての状態</option>
          {(Object.keys(stateLabel) as TState[]).map((s) => <option key={s} value={s}>{stateLabel[s]}を含む</option>)}
        </select>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-cream text-left text-xs text-ink-soft">
            <tr>
              <th className="px-4 py-3 font-semibold">種類</th>
              <th className="px-3 font-semibold">名称（原文）</th>
              {targetLocales.map((l) => <th key={l} className="px-2 font-semibold">{localeLabels[l].native}</th>)}
              <th className="px-3"><span className="sr-only">編集</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {shown.map((r) => (
              <tr key={r.key}>
                <td className="px-4 py-2.5 text-xs text-ink-soft">{kindLabel[r.kind as keyof typeof kindLabel]}</td>
                <td className="px-3 py-2.5 font-semibold">{r.label}</td>
                {targetLocales.map((l) => (
                  <td key={l} className="px-2 py-2.5">
                    <div className="flex items-center gap-1">
                      <StateChip state={r.states[l]} short />
                      {r.states[l] === "unreviewed" ? (
                        <button type="button" className="text-[11px] text-forest underline" onClick={() => r.markReviewed(l)}>確認済みに</button>
                      ) : null}
                    </div>
                  </td>
                ))}
                <td className="px-3 py-2.5 text-right">{r.edit ? <Link href={r.edit} className={btn("ghost")}>編集</Link> : null}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
