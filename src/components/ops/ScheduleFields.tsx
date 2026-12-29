"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { FlexSchedule } from "@/lib/ops/types";

type Row = { from: string; to: string; start: string; end: string };

/** 時間帯の選択肢（15分ごと・24:00まで） */
const TIMES = Array.from({ length: 97 }, (_, i) => `${String(Math.floor(i / 4)).padStart(2, "0")}:${String((i % 4) * 15).padStart(2, "0")}`);

function TimeSelect({ name, value, onChange, label }: { name: string; value: string; onChange: (v: string) => void; label: string }) {
  const opts = TIMES.includes(value) ? TIMES : [...TIMES, value].sort();
  return (
    <select name={name} value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} className={cn(inputClass, "min-w-0")}>
      {opts.map((t) => (
        <option key={t} value={t}>
          {t}
        </option>
      ))}
    </select>
  );
}
import { cn } from "@/lib/utils";
import { buttonClass, inputClass } from "./ui";

const WEEK = ["日", "月", "火", "水", "木", "金", "土"];

/** 撮影日時の決め方（候補日を決める／期間と時間帯から選んでもらう）の切り替え */
export function ScheduleFields({
  initialMode,
  flex,
  fixedEditor,
  excludeCalendar,
}: {
  initialMode: "fixed" | "flex";
  flex?: FlexSchedule;
  /** 候補日の入力欄（SlotEditor） */
  fixedEditor: ReactNode;
  /** 撮影できない日のカレンダー（DateCalendar） */
  excludeCalendar: ReactNode;
}) {
  const [mode, setMode] = useState(initialMode);
  const root = useRef<HTMLDivElement>(null);
  // 読み込み途中に選ばれていた場合も反映する
  useEffect(() => {
    const v = root.current?.querySelector<HTMLInputElement>('input[name="scheduling"]:checked')?.value;
    if (v === "fixed" || v === "flex") setMode(v);
  }, []);
  const f = flex;
  const [ranges, setRanges] = useState<Row[]>(
    (f?.ranges?.length ? f.ranges : [{ from: f?.from ?? "", to: f?.to ?? "" }]).map((r) => ({
      from: r.from,
      to: r.to,
      start: ("start" in r && r.start) || f?.start || "11:00",
      end: ("end" in r && r.end) || f?.end || "21:00",
    })),
  );
  const setRange = (i: number, patch: Partial<Row>) => setRanges((x) => x.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  // 追加した行は、直前の行と同じ期間・その続きの時間帯から始める（同じ期間で別の時間帯を入れやすく）
  const addRow = () =>
    setRanges((x) => {
      const last = x[x.length - 1];
      if (!last) return [{ from: "", to: "", start: "11:00", end: "21:00" }];
      const start = last.end < "24:00" ? last.end : last.start;
      return [...x, { from: last.from, to: last.to, start, end: start < "24:00" ? "24:00" : last.end }];
    });
  return (
    <div ref={root} className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-2">
        {(
          [
            ["fixed", "候補日を決める", "撮影できる日時が限られているとき。発信者は候補の中から参加できる日時をすべて選びます"],
            ["flex", "期間と時間帯から選んでもらう", "幅広く調整できるとき。発信者は期間・時間帯の中から第1〜第3希望の日時を選びます"],
          ] as const
        ).map(([v, title, sub]) => (
          <label key={v} className={cn("rounded-xl border px-3 py-2.5 text-sm", mode === v ? "border-brand bg-brand/5" : "border-line bg-white")}>
            <input type="radio" name="scheduling" value={v} defaultChecked={initialMode === v} onChange={() => setMode(v)} className="mr-2 accent-[var(--brand)]" />
            <b>{title}</b>
            <span className="mt-0.5 block text-xs text-muted">{sub}</span>
          </label>
        ))}
      </div>

      <div className={mode === "fixed" ? "" : "hidden"}>{fixedEditor}</div>

      <div className={cn("space-y-3 rounded-xl border border-line bg-white p-3", mode === "flex" ? "" : "hidden")}>
        <div className="space-y-2">
          <p className="text-sm font-bold">撮影できる期間と時間帯</p>
          {ranges.map((r, i) => (
            <div key={i} className="grid gap-2 rounded-xl border border-line p-2 sm:grid-cols-[minmax(0,1fr)_auto]">
              <div className="grid gap-2 md:grid-cols-2">
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                  <input type="date" name="flexFrom" aria-label={`期間${i + 1}の開始日`} value={r.from} onChange={(e) => setRange(i, { from: e.target.value, to: r.to || e.target.value })} className={cn(inputClass, "min-w-0")} />
                  <span className="text-sm">〜</span>
                  <input type="date" name="flexTo" aria-label={`期間${i + 1}の終了日`} value={r.to} min={r.from || undefined} onChange={(e) => setRange(i, { to: e.target.value })} className={cn(inputClass, "min-w-0")} />
                </div>
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                  <TimeSelect name="flexStart" label={`期間${i + 1}の時間帯（から）`} value={r.start} onChange={(v) => setRange(i, { start: v })} />
                  <span className="text-sm">〜</span>
                  <TimeSelect name="flexEnd" label={`期間${i + 1}の時間帯（まで）`} value={r.end} onChange={(v) => setRange(i, { end: v })} />
                </div>
              </div>
              {ranges.length > 1 ? (
                <button type="button" onClick={() => setRanges((x) => x.filter((_, j) => j !== i))} className={cn(buttonClass("outline", "sm"), "self-center justify-self-start")} aria-label={`期間${i + 1}を削除`}>
                  削除
                </button>
              ) : (
                <span className="hidden sm:block" />
              )}
              {r.start >= r.end && <p className="text-xs text-red-600 sm:col-span-2">「まで」は「から」より後の時刻にしてください</p>}
            </div>
          ))}
          {ranges.length < 8 && (
            <button type="button" onClick={addRow} className={buttonClass("outline", "sm")}>
              ＋ 期間・時間帯を追加（例：同じ期間で17:00〜24:00も／年末と1月上旬）
            </button>
          )}
          <p className="text-xs text-muted">同じ期間で時間帯を分けたいときは、行を追加して同じ日付のまま時間帯だけ変えてください。</p>
        </div>
        <fieldset>
          <legend className="mb-1 text-sm font-bold">撮影できる曜日</legend>
          <div className="flex flex-wrap gap-1.5">
            {WEEK.map((w, i) => (
              <label key={w} className="flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-sm has-[:checked]:border-brand has-[:checked]:bg-brand/5">
                <input type="checkbox" name="flexWeekdays" value={i} defaultChecked={f ? f.weekdays.includes(i) : true} className="accent-[var(--brand)]" />
                {w}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <label className="block text-sm">
            <span className="mb-1 block font-bold">1回の撮影</span>
            <select name="flexDuration" defaultValue={String(f?.durationMin ?? 60)} className={inputClass}>
              {[30, 60, 90, 120, 150, 180].map((m) => (
                <option key={m} value={m}>
                  {m}分
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-bold">開始時刻の刻み</span>
            <select name="flexStep" defaultValue={String(f?.stepMin ?? 30)} className={inputClass}>
              {[15, 30, 60].map((m) => (
                <option key={m} value={m}>
                  {m}分ごと
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-bold">同じ時間の人数</span>
            <input type="number" name="flexCapacity" min={1} max={20} defaultValue={f?.capacity ?? 2} className={inputClass} />
          </label>
        </div>
        <p className="text-xs text-muted">「同じ時間の人数」は、同じ開始時刻にお店に入れる人数の上限です（同伴者を含む）。</p>
        <div>
          <p className="mb-1 text-sm font-bold">撮影できない日（任意）</p>
          {excludeCalendar}
        </div>
      </div>
    </div>
  );
}
