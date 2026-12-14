"use client";

import { useState } from "react";
import { restaurants } from "@/data/restaurants";
import { setReviewStatus, useAllReviews } from "@/lib/admin-store";
import { demoReports } from "@/lib/demo-store";
import type { Review } from "@/lib/types";
import { Card, PageTitle, StatusPill, btn, inputCls } from "./ui";

const statusLabel: Record<Review["status"], string> = { pending: "承認待ち", approved: "公開中", rejected: "却下", hidden: "非表示" };
const reasonLabel: Record<string, string> = { spam: "宣伝・スパム", offensive: "不適切な内容", false: "事実と異なる", other: "その他" };

export function ReviewsAdmin() {
  const reviews = useAllReviews();
  const reports = demoReports.useValue();
  const [filter, setFilter] = useState<Review["status"] | "all">("pending");
  const shown = reviews.filter((r) => filter === "all" || r.status === filter);
  const name = (id: string) => restaurants.find((r) => r.id === id)?.name.ja ?? id;
  const openReports = reports.filter((r) => r.status === "open");
  return (
    <div>
      <PageTitle title="口コミ管理" lead="投稿された口コミは承認後に公開されます。ここでの変更は、このブラウザで表示する公開サイトのデモにも反映されます。" />
      {openReports.length ? (
        <Card className="mb-5 border-terra/40">
          <h2 className="font-bold">未対応の通報（{openReports.length}件）</h2>
          <ul className="mt-2 divide-y divide-line text-sm">
            {openReports.map((rep) => {
              const rv = reviews.find((r) => r.id === rep.reviewId);
              return (
                <li key={rep.id} className="flex flex-wrap items-center gap-3 py-2">
                  <span className="font-semibold">{reasonLabel[rep.reason] ?? rep.reason}</span>
                  <span className="min-w-0 flex-1 truncate text-ink-soft">{rv ? `${name(rv.restaurantId)}：「${rv.comment}」` : rep.reviewId}</span>
                  {rv ? <button type="button" className={btn("danger")} onClick={() => setReviewStatus(rv.id, "hidden")}>非表示にする</button> : null}
                  <button type="button" className={btn()} onClick={() => demoReports.update((l) => l.map((x) => (x.id === rep.id ? { ...x, status: "resolved" } : x)))}>対応済み</button>
                </li>
              );
            })}
          </ul>
        </Card>
      ) : null}
      <div className="mb-4 flex items-center gap-3">
        <select className={`${inputCls} w-auto`} value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} aria-label="状態で絞り込み">
          <option value="all">すべて（{reviews.length}）</option>
          {(Object.keys(statusLabel) as Review["status"][]).map((s) => (
            <option key={s} value={s}>{statusLabel[s]}（{reviews.filter((r) => r.status === s).length}）</option>
          ))}
        </select>
      </div>
      <ul className="grid gap-3">
        {shown.map((r) => (
          <li key={r.id} className="rounded-2xl border border-line bg-white p-4">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <StatusPill tone={r.status === "approved" ? "ok" : r.status === "pending" ? "warn" : "muted"}>{statusLabel[r.status]}</StatusPill>
              {r.isDemo ? <StatusPill tone="terra">デモ</StatusPill> : null}
              <span className="font-semibold">{name(r.restaurantId)}</span>
              <span className="text-terra">{"★".repeat(r.rating)}<span className="text-cream-300">{"★".repeat(5 - r.rating)}</span></span>
              <span className="text-ink-soft">{r.date}・{r.nickname}・{r.partySize}人・{r.lang}</span>
            </div>
            <p className="mt-2 text-[15px]">{r.comment}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {r.status !== "approved" ? <button type="button" className={btn("primary")} onClick={() => setReviewStatus(r.id, "approved")}>承認して公開</button> : null}
              {r.status === "pending" ? <button type="button" className={btn()} onClick={() => setReviewStatus(r.id, "rejected")}>却下</button> : null}
              {r.status === "approved" ? <button type="button" className={btn("danger")} onClick={() => setReviewStatus(r.id, "hidden")}>非表示</button> : null}
            </div>
          </li>
        ))}
        {shown.length === 0 ? <li className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-ink-soft">該当する口コミはありません。</li> : null}
      </ul>
    </div>
  );
}
