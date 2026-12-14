"use client";

import Link from "next/link";
import { articles } from "@/data/articles";
import { localeLabels } from "@/i18n/locales";
import { eventLog } from "@/lib/analytics-client";
import { targetLocales, translationState, useAdminRestaurants, useAllReviews } from "@/lib/admin-store";
import { demoInquiries, demoReports } from "@/lib/demo-store";
import { Card, PageTitle, StatusPill } from "./ui";

type Connections = { supabase: boolean; mail: boolean; auth: boolean; indexing: boolean };

export function Dashboard({ connections }: { connections: Connections }) {
  const stores = useAdminRestaurants();
  const reviews = useAllReviews();
  const inquiries = demoInquiries.useValue();
  const reports = demoReports.useValue();
  const events = eventLog.useValue();

  const stats = [
    { label: "掲載店舗（公開中）", value: stores.filter((r) => r.published).length, sub: `全${stores.length}店（うちデモ店舗 ${stores.filter((r) => r.isDemo).length}）`, href: "/admin/restaurants" },
    { label: "非公開・下書き", value: stores.filter((r) => !r.published).length, href: "/admin/restaurants" },
    { label: "承認待ちの口コミ", value: reviews.filter((r) => r.status === "pending").length, sub: `未対応の通報 ${reports.filter((r) => r.status === "open").length}件`, href: "/admin/reviews" },
    { label: "未対応のお問い合わせ", value: inquiries.filter((i) => i.status === "new").length, sub: `合計 ${inquiries.length}件（このブラウザ）`, href: "/admin/inquiries" },
    { label: "特集記事", value: articles.length, href: "/admin/articles" },
    { label: "情報確認日が未設定", value: stores.filter((r) => !r.verifiedAt).length, sub: "実在店舗は確認日・出典が必須", href: "/admin/restaurants" },
  ];

  const conn = [
    { label: "データベース（Supabase）", ok: connections.supabase, off: "未接続：サンプルデータで表示中" },
    { label: "フォーム送信（メール）", ok: connections.mail, off: "未接続：フォームは送信されません" },
    { label: "管理画面の認証", ok: connections.auth, off: "未設定：本番データを扱う前に必ず設定" },
    { label: "検索エンジンへの公開", ok: connections.indexing, off: "noindex（プレビュー）" },
  ];

  const count = (n: string) => events.filter((e) => e.name === n).length;

  return (
    <div>
      <PageTitle title="ダッシュボード" lead="数値はサンプルデータ・このブラウザ内の操作から集計しています。実績値ではありません。" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-2xl border border-line bg-white p-5 hover:border-forest">
            <p className="text-sm text-ink-soft">{s.label}</p>
            <p className="mt-1 text-3xl font-bold tabular-nums">{s.value}</p>
            {s.sub ? <p className="mt-1 text-xs text-ink-soft">{s.sub}</p> : null}
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-bold">接続状況</h2>
          <ul className="mt-3 divide-y divide-line text-sm">
            {conn.map((c) => (
              <li key={c.label} className="flex items-center justify-between gap-3 py-2.5">
                <span>{c.label}</span>
                {c.ok ? <StatusPill tone="ok">接続済み</StatusPill> : <StatusPill tone="warn">{c.off}</StatusPill>}
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="font-bold">店舗情報の翻訳状況</h2>
          <table className="mt-3 w-full text-sm">
            <thead className="text-left text-xs text-ink-soft">
              <tr><th className="py-1.5 font-semibold">言語</th><th className="font-semibold">確認済み</th><th className="font-semibold">未確認</th><th className="font-semibold">未登録</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {targetLocales.map((l) => {
                const states = stores.map((r) => translationState(r.description, r.translationStatus, l));
                return (
                  <tr key={l}>
                    <td className="py-2">{localeLabels[l].native}</td>
                    <td className="tabular-nums">{states.filter((s) => s === "reviewed").length}</td>
                    <td className="tabular-nums text-terra-600">{states.filter((s) => s === "unreviewed").length}</td>
                    <td className="tabular-nums text-ink-soft">{states.filter((s) => s === "missing").length}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <Link href="/admin/translations" className="mt-3 inline-block text-sm font-semibold text-forest underline">翻訳管理へ</Link>
        </Card>
      </div>

      <Card className="mt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-bold">利用状況（このブラウザで記録したイベント）</h2>
          <Link href="/admin/analytics" className="text-sm font-semibold text-forest underline">詳しく見る</Link>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
          {[["検索", "search"], ["店舗詳細の閲覧", "restaurant_view"], ["外部予約リンクのクリック", "reservation_click"], ["お気に入り追加", "favorite_add"]].map(([label, n]) => (
            <div key={n}>
              <dt className="text-ink-soft">{label}</dt>
              <dd className="text-2xl font-bold tabular-nums">{count(n)}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs text-ink-soft">外部予約リンクのクリック数は「予約サイトへ移動した回数」であり、予約数・来店数ではありません。</p>
      </Card>
    </div>
  );
}
