"use client";

import Link from "next/link";
import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { areas } from "@/data/areas";
import { cuisines } from "@/data/cuisines";
import { deleteRestaurant, resetAdminData, saveRestaurant, targetLocales, translationState, useAdminRestaurants } from "@/lib/admin-store";
import { yenRange } from "@/lib/format";
import { PageTitle, StateChip, StatusPill, btn, inputCls } from "./ui";

export function RestaurantList() {
  const list = useAdminRestaurants();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "published" | "draft">("all");
  const shown = list.filter((r) => {
    if (filter === "published" && !r.published) return false;
    if (filter === "draft" && r.published) return false;
    const hay = `${r.name.ja} ${r.name.en ?? ""} ${r.slug}`.toLowerCase();
    return hay.includes(q.trim().toLowerCase());
  });
  return (
    <div>
      <PageTitle
        title="店舗管理"
        lead="公開・非公開の切り替え、店舗情報・グループ対応・予約導線・翻訳の編集ができます。"
        actions={
          <>
            <button type="button" className={btn("ghost")} onClick={() => confirm("管理画面での変更をすべて破棄して、サンプルデータに戻しますか？") && resetAdminData()}>サンプルに戻す</button>
            <Link href="/admin/restaurants/new" className={btn("primary")}><Plus size={16} aria-hidden />新規登録</Link>
          </>
        }
      />
      <div className="mb-4 flex flex-wrap gap-3">
        <label className="relative min-w-60 flex-1">
          <span className="sr-only">店舗名で検索</span>
          <Search size={16} className="absolute top-2.5 left-3 text-ink-soft" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="店舗名・スラッグで検索" className={`${inputCls} pl-9`} />
        </label>
        <select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} className={`${inputCls} w-auto`} aria-label="公開状態">
          <option value="all">すべて</option>
          <option value="published">公開中</option>
          <option value="draft">非公開</option>
        </select>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="bg-cream text-left text-xs text-ink-soft">
            <tr>
              <th className="px-4 py-3 font-semibold">店舗</th>
              <th className="px-3 font-semibold">エリア / ジャンル</th>
              <th className="px-3 font-semibold">予算</th>
              <th className="px-3 font-semibold">最大人数</th>
              <th className="px-3 font-semibold">翻訳</th>
              <th className="px-3 font-semibold">確認日</th>
              <th className="px-3 font-semibold">公開</th>
              <th className="px-3"><span className="sr-only">操作</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {shown.map((r) => (
              <tr key={r.id} className="align-top">
                <td className="px-4 py-3">
                  <Link href={`/admin/restaurants/${r.id}`} className="font-semibold hover:underline">{r.name.ja}</Link>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-ink-soft">
                    {r.name.en}
                    {r.isDemo ? <StatusPill tone="terra">デモ</StatusPill> : null}
                  </div>
                </td>
                <td className="px-3 py-3">
                  {areas.find((a) => a.id === r.areaId)?.name.ja}
                  <div className="text-xs text-ink-soft">{r.cuisineIds.map((c) => cuisines.find((x) => x.id === c)?.name.ja).join("・")}</div>
                </td>
                <td className="px-3 py-3 tabular-nums">{yenRange(r.budget.min, r.budget.max, "ja")}</td>
                <td className="px-3 py-3 tabular-nums">{r.group.maxGroup ?? <span className="text-ink-soft">要確認</span>}</td>
                <td className="px-3 py-3">
                  <div className="flex flex-wrap gap-1">
                    {targetLocales.map((l) => (
                      <span key={l} className="flex items-center gap-0.5 text-[11px]">
                        <span className="text-ink-soft">{l}</span>
                        <StateChip state={translationState(r.description, r.translationStatus, l)} short />
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-3 py-3 text-xs">{r.verifiedAt ?? <span className="text-terra-600">未設定</span>}</td>
                <td className="px-3 py-3">
                  <label className="inline-flex cursor-pointer items-center gap-2">
                    <input type="checkbox" className="size-4 accent-forest" checked={r.published} onChange={(e) => saveRestaurant({ ...r, published: e.target.checked, updatedAt: new Date().toISOString().slice(0, 10) })} />
                    <span className="text-xs">{r.published ? "公開" : "非公開"}</span>
                  </label>
                </td>
                <td className="px-3 py-3 text-right whitespace-nowrap">
                  <Link href={`/admin/restaurants/${r.id}`} className={btn("outline")}>編集</Link>{" "}
                  <button type="button" className={btn("danger")} onClick={() => confirm(`「${r.name.ja}」を削除しますか？（デモ管理画面内のみ）`) && deleteRestaurant(r.id)}>削除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 ? <p className="p-6 text-center text-sm text-ink-soft">該当する店舗がありません。</p> : null}
      </div>
    </div>
  );
}
