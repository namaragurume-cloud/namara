"use client";

import { demoInquiries, type DemoInquiry } from "@/lib/demo-store";
import { PageTitle, StatusPill, btn, inputCls } from "./ui";

const kindLabel: Record<DemoInquiry["kind"], string> = { listing: "掲載希望", partner: "ホテル・観光事業者", contact: "一般のお問い合わせ" };
const statusLabel: Record<DemoInquiry["status"], string> = { new: "未対応", in_progress: "対応中", done: "完了" };
const fieldLabel: Record<string, string> = {
  companyName: "会社名", storeName: "店舗名", contactName: "担当者名", email: "メール", phone: "電話番号", address: "住所", website: "公式サイト",
  groupCapacity: "グループ対応人数", organization: "会社名・団体名", orgType: "業種", topic: "種別", message: "内容", restaurant: "対象店舗", locale: "言語",
};

export function InquiriesAdmin() {
  const list = demoInquiries.useValue();
  return (
    <div>
      <PageTitle
        title="お問い合わせ管理"
        lead="送信先（メール・データベース）が未設定のプレビューで入力されたフォームの内容を、このブラウザ内にのみ表示しています。実際には送信されていません。"
      />
      <ul className="grid gap-3">
        {list.map((q) => (
          <li key={q.id} className="rounded-2xl border border-line bg-white p-4">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <StatusPill tone={q.status === "new" ? "warn" : q.status === "done" ? "ok" : "muted"}>{statusLabel[q.status]}</StatusPill>
              <span className="font-semibold">{kindLabel[q.kind]}</span>
              <time className="text-ink-soft">{new Date(q.at).toLocaleString("ja-JP")}</time>
              <div className="ml-auto flex gap-2">
                <select aria-label="対応状況" className={`${inputCls} w-auto py-1`} value={q.status} onChange={(e) => demoInquiries.update((l) => l.map((x) => (x.id === q.id ? { ...x, status: e.target.value as DemoInquiry["status"] } : x)))}>
                  {(Object.keys(statusLabel) as DemoInquiry["status"][]).map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
                </select>
                <button type="button" className={btn("danger")} onClick={() => confirm("削除しますか？") && demoInquiries.update((l) => l.filter((x) => x.id !== q.id))}>削除</button>
              </div>
            </div>
            <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-[9rem_1fr]">
              {Object.entries(q.fields).filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-ink-soft">{fieldLabel[k] ?? k}</dt>
                  <dd className="break-words whitespace-pre-wrap">{v}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
        {list.length === 0 ? <li className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-ink-soft">まだありません。公開サイトの「掲載希望」「お問い合わせ」フォームから入力すると、ここに表示されます。</li> : null}
      </ul>
    </div>
  );
}
