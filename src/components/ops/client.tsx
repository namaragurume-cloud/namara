"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";
import { buttonClass, inputClass, type BtnVariant } from "./ui";

/** 送信中は押せないボタン */
export function SubmitButton({
  children,
  variant = "primary",
  size = "md",
  className,
  confirm,
  name,
  value,
  formAction,
}: {
  children: React.ReactNode;
  variant?: BtnVariant;
  size?: "md" | "sm";
  className?: string;
  confirm?: string;
  name?: string;
  value?: string;
  /** フォームの action の代わりに送る先（同じフォームで別の操作をするとき） */
  formAction?: (fd: FormData) => void | Promise<void>;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      name={name}
      value={value}
      formAction={formAction}
      disabled={pending}
      className={cn(buttonClass(variant, size), className)}
      onClick={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {pending ? "処理中…" : children}
    </button>
  );
}

/** クリップボードにコピー */
export function CopyButton({ text, label = "コピー", size = "sm", variant = "outline" }: { text: string; label?: string; size?: "md" | "sm"; variant?: BtnVariant }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={buttonClass(variant, size)}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          const ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
        }
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
    >
      {done ? "コピーしました" : label}
    </button>
  );
}

type SlotRow = { id: string; date: string; start: string; end: string; capacity: number };

const WEEK = ["日", "月", "火", "水", "木", "金", "土"];

/** from〜to の日付（YYYY-MM-DD）のうち、指定の曜日だけ */
function datesBetween(from: string, to: string, weekdays: number[]): string[] {
  const out: string[] = [];
  const d = new Date(`${from}T00:00:00Z`);
  const end = new Date(`${to}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || Number.isNaN(end.getTime())) return out;
  for (let i = 0; d <= end && i < 400; i++) {
    if (weekdays.includes(d.getUTCDay())) out.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}

/** 撮影候補日の入力（期間でまとめて追加／行の追加・削除） */
export function SlotEditor({ initial }: { initial: SlotRow[] }) {
  const blank = (): SlotRow => ({ id: "", date: "", start: "18:00", end: "20:00", capacity: 1 });
  const [rows, setRows] = useState<SlotRow[]>(initial.length ? initial : [blank()]);
  const set = (i: number, patch: Partial<SlotRow>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  // まとめて追加
  const [bulk, setBulk] = useState({ from: "", to: "", start: "14:00", end: "16:00", capacity: 1, weekdays: [0, 1, 2, 3, 4, 5, 6] });
  const [bulkMsg, setBulkMsg] = useState("");
  const addBulk = () => {
    if (!bulk.from || !bulk.to || bulk.from > bulk.to) return setBulkMsg("開始日と終了日を入れてください（開始日 ≦ 終了日）");
    if (!bulk.start || !bulk.end || bulk.start >= bulk.end) return setBulkMsg("時間は「開始 ＜ 終了」で入れてください");
    const dates = datesBetween(bulk.from, bulk.to, bulk.weekdays);
    if (dates.length === 0) return setBulkMsg("この期間・曜日に当てはまる日がありません");
    const kept = rows.filter((r) => r.date); // 日付が空の行は消す
    const has = new Set(kept.map((r) => `${r.date} ${r.start}`));
    const add = dates.filter((d) => !has.has(`${d} ${bulk.start}`)).map((date) => ({ id: "", date, start: bulk.start, end: bulk.end, capacity: bulk.capacity }));
    setBulkMsg(add.length ? `${add.length}日分を追加しました（同じ日時の行は追加していません）` : "すべて追加済みです");
    const next = [...kept, ...add].sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
    setRows(next.length ? next : [blank()]);
  };
  return (
    <div className="space-y-2">
      <div className="space-y-2 rounded-xl border border-brand/30 bg-brand/5 p-3">
        <p className="text-sm font-bold">期間でまとめて追加</p>
        <p className="text-xs text-muted">例：1/12〜1/31 の 14:00〜16:00 → 期間内の毎日が候補日になります。発信者は日付を選ぶだけです。</p>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
          <label className="block text-xs">
            <span className="mb-0.5 block font-bold">開始日</span>
            <input type="date" value={bulk.from} onChange={(e) => setBulk({ ...bulk, from: e.target.value, to: bulk.to || e.target.value })} className={inputClass} />
          </label>
          <label className="block text-xs">
            <span className="mb-0.5 block font-bold">終了日</span>
            <input type="date" value={bulk.to} min={bulk.from || undefined} onChange={(e) => setBulk({ ...bulk, to: e.target.value })} className={inputClass} />
          </label>
          <label className="block text-xs">
            <span className="mb-0.5 block font-bold">開始時刻</span>
            <input type="time" value={bulk.start} onChange={(e) => setBulk({ ...bulk, start: e.target.value })} className={inputClass} />
          </label>
          <label className="block text-xs">
            <span className="mb-0.5 block font-bold">終了時刻</span>
            <input type="time" value={bulk.end} onChange={(e) => setBulk({ ...bulk, end: e.target.value })} className={inputClass} />
          </label>
          <label className="block text-xs">
            <span className="mb-0.5 block font-bold">人数（同伴者を含む）</span>
            <input type="number" min={1} max={50} value={bulk.capacity} onChange={(e) => setBulk({ ...bulk, capacity: Number(e.target.value) || 1 })} className={inputClass} />
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold">曜日</span>
          {WEEK.map((w, i) => (
            <label key={w} className="flex items-center gap-1 rounded-lg border border-line bg-white px-2 py-1 text-xs has-[:checked]:border-brand has-[:checked]:bg-brand/5">
              <input
                type="checkbox"
                checked={bulk.weekdays.includes(i)}
                onChange={(e) => setBulk({ ...bulk, weekdays: e.target.checked ? [...bulk.weekdays, i].sort() : bulk.weekdays.filter((x) => x !== i) })}
                className="accent-[var(--brand)]"
              />
              {w}
            </label>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={addBulk} className={buttonClass("primary", "sm")}>
            この期間を候補日に追加
          </button>
          {bulkMsg && <span className="text-xs text-muted">{bulkMsg}</span>}
        </div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-muted">候補日：{rows.filter((r) => r.date).length}件</p>
        {rows.some((r) => r.date) && (
          <button
            type="button"
            onClick={() => {
              if (window.confirm("候補日をすべて消しますか？（保存するまでは元に戻せます）")) setRows([blank()]);
            }}
            className={buttonClass("outline", "sm")}
          >
            すべて削除
          </button>
        )}
      </div>
      {rows.map((r, i) => (
        <div key={i} className="grid grid-cols-[1fr_auto] gap-2 rounded-xl border border-line p-2 md:grid-cols-[1.4fr_1fr_1fr_0.8fr_auto] md:border-0 md:p-0">
          <input type="hidden" name="slotId" value={r.id} />
          <input aria-label="日付" type="date" name="slotDate" value={r.date} onChange={(e) => set(i, { date: e.target.value })} className={cn(inputClass, "col-span-2 md:col-span-1")} />
          <input aria-label="開始" type="time" name="slotStart" value={r.start} onChange={(e) => set(i, { start: e.target.value })} className={inputClass} />
          <input aria-label="終了" type="time" name="slotEnd" value={r.end} onChange={(e) => set(i, { end: e.target.value })} className={inputClass} />
          <label className="flex items-center gap-1 text-xs text-muted">
            <input aria-label="この枠に入れる人数（同伴者を含む）" type="number" min={1} max={50} name="slotCapacity" value={r.capacity} onChange={(e) => set(i, { capacity: Number(e.target.value) || 1 })} className={inputClass} />
            <span className="whitespace-nowrap">人まで</span>
          </label>
          <button type="button" onClick={() => setRows((x) => (x.length > 1 ? x.filter((_, j) => j !== i) : [blank()]))} className={buttonClass("outline", "sm")} aria-label="この枠を削除">
            削除
          </button>
        </div>
      ))}
      <button type="button" onClick={() => setRows((x) => [...x, { ...blank(), start: x.at(-1)?.start ?? "18:00", end: x.at(-1)?.end ?? "20:00" }])} className={buttonClass("outline", "sm")}>
        ＋ 候補日を1日追加
      </button>
    </div>
  );
}

/** 全選択・全解除つきのチェックボックス一覧 */
export function CheckAll({ formId, name }: { formId: string; name: string }) {
  const toggle = (on: boolean) => {
    const list = document.querySelectorAll<HTMLInputElement>(`#${formId} input[name="${name}"]:not(:disabled)`);
    list.forEach((el) => (el.checked = on));
    // 合計の表示などが追従できるように知らせる
    list[0]?.dispatchEvent(new Event("change", { bubbles: true }));
  };
  return (
    <span className="flex gap-2">
      <button type="button" className={buttonClass("outline", "sm")} onClick={() => toggle(true)}>
        全員選択
      </button>
      <button type="button" className={buttonClass("outline", "sm")} onClick={() => toggle(false)}>
        解除
      </button>
    </span>
  );
}

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className={cn(buttonClass("dark"), "print:hidden")}>
      PDFで保存・印刷
    </button>
  );
}
