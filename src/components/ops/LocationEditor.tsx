"use client";

import { useState } from "react";
import type { CampaignLocation } from "@/lib/ops/types";
import { buttonClass, inputClass } from "./ui";

type Row = { id: string; name: string; address: string; note: string };
const blank = (): Row => ({ id: "", name: "", address: "", note: "" });

/** 撮影する店舗の選択肢（複数店舗のお店で、発信者に選んでもらう） */
export function LocationEditor({ initial }: { initial: CampaignLocation[] }) {
  const [rows, setRows] = useState<Row[]>(initial.map((l) => ({ id: l.id, name: l.name, address: l.address ?? "", note: l.note ?? "" })));
  const set = (i: number, patch: Partial<Row>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  return (
    <div className="space-y-2">
      {rows.length === 0 && <p className="text-xs text-muted">1店舗だけの案件は、入れなくてOKです（店舗に登録した住所を使います）。</p>}
      {rows.map((r, i) => (
        <div key={i} className="space-y-2 rounded-xl border border-line p-2">
          <input type="hidden" name="locId" value={r.id} />
          <div className="grid gap-2 md:grid-cols-[1fr_2fr_auto]">
            <input name="locName" value={r.name} onChange={(e) => set(i, { name: e.target.value })} maxLength={40} placeholder="店舗名（例：花川店）" aria-label={`店舗${i + 1}の名前`} className={inputClass} />
            <input name="locAddress" value={r.address} onChange={(e) => set(i, { address: e.target.value })} maxLength={120} placeholder="住所（任意。撮影日の連絡に載ります）" aria-label={`店舗${i + 1}の住所`} className={inputClass} />
            <button type="button" onClick={() => setRows((x) => x.filter((_, j) => j !== i))} className={buttonClass("outline", "sm")} aria-label={`店舗${i + 1}を削除`}>
              削除
            </button>
          </div>
          <textarea
            name="locNote"
            value={r.note}
            onChange={(e) => set(i, { note: e.target.value })}
            rows={2}
            maxLength={300}
            placeholder="営業時間・撮影できる時間など（任意。例：11:00〜15:00／17:00〜20:30）"
            aria-label={`店舗${i + 1}のメモ`}
            className={inputClass}
          />
        </div>
      ))}
      {rows.length < 20 && (
        <button type="button" onClick={() => setRows((x) => [...x, blank()])} className={buttonClass("outline", "sm")}>
          ＋ 撮影店舗を追加
        </button>
      )}
    </div>
  );
}
