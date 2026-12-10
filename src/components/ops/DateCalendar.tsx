"use client";

import { useState } from "react";
import { fmtDate } from "@/lib/ops/dates";
import { cn } from "@/lib/utils";
import { buttonClass, inputClass } from "./ui";

const WEEK = ["日", "月", "火", "水", "木", "金", "土"];

const TONES = {
  brand: { sel: "bg-brand font-bold text-white", allowed: "bg-brand/10 font-bold text-brand hover:bg-brand/20" },
  sky: { sel: "bg-sky-700 font-bold text-white", allowed: "bg-sky-100 font-bold text-sky-800 hover:bg-sky-200" },
} as const;

const ymd = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

/**
 * 月のカレンダーから日付を選ぶ。
 *  - multi：何日でも選べる（案件の投稿日など）
 *  - single：1日だけ選ぶ。allowed を渡すとその日だけ選べる（発信者が投稿日を選ぶなど）
 * 選んだ日付は name の hidden input として送信されます。
 */
export function DateCalendar({
  name,
  mode,
  initial = [],
  allowed,
  today,
  allowPast,
  rangeTool,
  values,
  tone = "brand",
  selectedLabel = "選択中",
}: {
  name: string;
  mode: "multi" | "single";
  initial?: string[];
  allowed?: string[];
  /** 今日（YYYY-MM-DD）。これより前は選べない */
  today: string;
  /** 過去の日付も選べるようにする（実施済みの案件を登録するとき） */
  allowPast?: boolean;
  /** 「〇日〜〇日」をまとめて選ぶ欄と「すべて解除」を出す（multi のとき） */
  rangeTool?: boolean;
  /** 送信する値を日付から置き換える（日付 → 値）。発信者が候補日を日付で選ぶときなど */
  values?: Record<string, string>;
  /** 色（撮影日と投稿日を見分けやすくする） */
  tone?: "brand" | "sky";
  /** 選んだ日の一覧の見出し */
  selectedLabel?: string;
}) {
  const T = TONES[tone];
  const [selected, setSelected] = useState<string[]>([...new Set(initial)].sort());
  const start = (selected[0] ?? allowed?.find((d) => d >= today) ?? allowed?.[0] ?? today).slice(0, 7);
  const [month, setMonth] = useState(start); // YYYY-MM
  const y = Number(month.slice(0, 4));
  const m = Number(month.slice(5, 7)) - 1;
  const firstDow = new Date(Date.UTC(y, m, 1)).getUTCDay();
  const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const allowedSet = allowed ? new Set(allowed) : null;
  const move = (delta: number) => {
    const d = new Date(Date.UTC(y, m + delta, 1));
    setMonth(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`);
  };
  const [range, setRange] = useState({ from: "", to: "" });
  const selectRange = () => {
    if (!range.from || !range.to || range.from > range.to) return;
    const add: string[] = [];
    const d = new Date(`${range.from}T00:00:00Z`);
    const end = new Date(`${range.to}T00:00:00Z`);
    for (let i = 0; d <= end && i < 400; i++) {
      const v = d.toISOString().slice(0, 10);
      if ((!allowedSet || allowedSet.has(v)) && (allowPast || v >= today)) add.push(v);
      d.setUTCDate(d.getUTCDate() + 1);
    }
    setSelected((cur) => [...new Set([...cur, ...add])].sort());
    setMonth(range.from.slice(0, 7));
  };
  const toggle = (d: string) =>
    setSelected((cur) => (mode === "single" ? (cur[0] === d ? [] : [d]) : cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d].sort()));

  return (
    <div className="rounded-xl border border-line bg-white p-3">
      {selected.map((d) => (
        <input key={d} type="hidden" name={name} value={values ? (values[d] ?? "") : d} />
      ))}
      {rangeTool && mode === "multi" && (
        <div className="mb-3 space-y-2 rounded-lg bg-mist p-2">
          <p className="text-xs font-bold">期間でまとめて選ぶ</p>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5">
            <input type="date" aria-label="期間の開始日" value={range.from} onChange={(e) => setRange({ from: e.target.value, to: range.to || e.target.value })} className={cn(inputClass, "min-w-0")} />
            <span className="text-xs">〜</span>
            <input type="date" aria-label="期間の終了日" value={range.to} min={range.from || undefined} onChange={(e) => setRange({ ...range, to: e.target.value })} className={cn(inputClass, "min-w-0")} />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={selectRange} disabled={!range.from || !range.to || range.from > range.to} className={buttonClass("primary", "sm")}>
              この期間をすべて選ぶ
            </button>
            {selected.length > 0 && (
              <button type="button" onClick={() => setSelected([])} className={buttonClass("outline", "sm")}>
                選択をすべて解除
              </button>
            )}
          </div>
        </div>
      )}
      <div className="mb-2 flex items-center justify-between">
        <button type="button" onClick={() => move(-1)} className="rounded-lg px-3 py-1 text-lg font-bold hover:bg-mist" aria-label="前の月">
          ‹
        </button>
        <b className="num text-sm">
          {y}年{m + 1}月
        </b>
        <button type="button" onClick={() => move(1)} className="rounded-lg px-3 py-1 text-lg font-bold hover:bg-mist" aria-label="次の月">
          ›
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {WEEK.map((w, i) => (
          <span key={w} className={cn("py-1 font-bold", i === 0 ? "text-rose-600" : i === 6 ? "text-sky-700" : "text-muted")}>
            {w}
          </span>
        ))}
        {Array.from({ length: firstDow }, (_, i) => (
          <span key={`b${i}`} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const d = ymd(y, m, i + 1);
          const isSel = selected.includes(d);
          const isAllowed = allowedSet ? allowedSet.has(d) : true;
          const disabled = !isAllowed || (!allowPast && d < today && !isSel);
          return (
            <button
              key={d}
              type="button"
              disabled={disabled}
              onClick={() => toggle(d)}
              aria-pressed={isSel}
              aria-label={fmtDate(d)}
              className={cn(
                "num aspect-square rounded-lg text-sm",
                isSel ? T.sel : disabled ? "text-zinc-300" : allowedSet ? T.allowed : "hover:bg-mist",
                d === today && !isSel && "ring-1 ring-inset ring-zinc-400",
              )}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-muted">
        {selected.length ? (
          <>
            {selectedLabel}：<b className="text-ink">{selected.map(fmtDate).join("・")}</b>
          </>
        ) : mode === "multi" ? (
          "日付をタップして選んでください（複数選べます）"
        ) : allowedSet ? (
          "色のついた日から選んでください"
        ) : (
          "日付をタップして選んでください"
        )}
      </p>
    </div>
  );
}
