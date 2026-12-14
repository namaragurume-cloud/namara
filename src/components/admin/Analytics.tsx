"use client";

import { eventLog } from "@/lib/analytics-client";
import { eventNames, type EventName } from "@/lib/analytics-events";
import { Card, PageTitle, btn } from "./ui";

const labels: Record<EventName, string> = {
  search: "検索",
  restaurant_view: "店舗詳細の閲覧",
  reservation_click: "外部予約リンクのクリック",
  favorite_add: "お気に入り追加",
  favorite_remove: "お気に入り解除",
  language_switch: "言語切り替え",
  article_view: "特集記事の閲覧",
  listing_request: "掲載希望フォーム",
  partner_inquiry: "観光事業者のお問い合わせ",
  contact_inquiry: "一般のお問い合わせ",
  review_submit: "口コミ投稿",
  review_report: "口コミの通報",
  share: "URL・QRコードの共有",
};

export function Analytics() {
  const events = eventLog.useValue();
  const props = (n: EventName, key: string) => {
    const m = new Map<string, number>();
    for (const e of events) if (e.name === n && e.props[key] != null) m.set(String(e.props[key]), (m.get(String(e.props[key])) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  };
  return (
    <div>
      <PageTitle
        title="利用状況"
        lead="このブラウザで記録したイベントを表示しています。Supabase 接続後は全利用者分を analytics_events テーブルに集計します（個人を特定する情報は保存しません）。"
        actions={<button type="button" className={btn("danger")} onClick={() => eventLog.write([])}>記録を消去</button>}
      />
      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Card>
          <h2 className="font-bold">イベント数</h2>
          <table className="mt-3 w-full text-sm">
            <tbody className="divide-y divide-line">
              {eventNames.map((n) => (
                <tr key={n}>
                  <td className="py-2">{labels[n]}<span className="ml-2 font-mono text-[11px] text-ink-soft">{n}</span></td>
                  <td className="text-right font-semibold tabular-nums">{events.filter((e) => e.name === n).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-ink-soft">「外部予約リンクのクリック」は予約サイトへの移動回数です。実際の予約・来店（送客実績）とは区別して扱います。</p>
        </Card>
        <div className="grid gap-4">
          {([["search", "party", "検索された人数"], ["search", "area", "検索されたエリア"], ["reservation_click", "type", "クリックされた予約先の種類"], ["language_switch", "to", "切り替え先の言語"]] as const).map(([n, k, title]) => (
            <Card key={title}>
              <h2 className="font-bold">{title}</h2>
              <ul className="mt-2 text-sm">
                {props(n, k).map(([v, c]) => (
                  <li key={v} className="flex justify-between py-1"><span>{v}</span><span className="tabular-nums">{c}</span></li>
                ))}
                {props(n, k).length === 0 ? <li className="text-ink-soft">記録なし</li> : null}
              </ul>
            </Card>
          ))}
        </div>
      </div>
      <Card className="mt-4">
        <h2 className="font-bold">最近のイベント</h2>
        <ul className="mt-2 max-h-96 divide-y divide-line overflow-auto text-sm">
          {events.slice(0, 100).map((e, i) => (
            <li key={i} className="flex flex-wrap gap-x-3 py-1.5">
              <time className="tabular-nums text-ink-soft">{new Date(e.at).toLocaleString("ja-JP")}</time>
              <span className="font-semibold">{labels[e.name] ?? e.name}</span>
              <span className="text-ink-soft">{e.path}</span>
              <span className="font-mono text-xs text-ink-soft">{JSON.stringify(e.props)}</span>
            </li>
          ))}
          {events.length === 0 ? <li className="py-2 text-ink-soft">まだ記録がありません。公開サイトで検索やお気に入り登録をすると表示されます。</li> : null}
        </ul>
      </Card>
    </div>
  );
}
