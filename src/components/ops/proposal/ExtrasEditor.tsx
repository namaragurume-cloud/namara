"use client";

import { useState } from "react";
import { buttonClass, inputClass } from "@/components/ops/ui";
import type { ProposalExtra } from "@/lib/ops/types";

type Row = { label: string; unitPrice: string; qty: string; unit: string; perPerson: boolean };

const toRow = (x: ProposalExtra): Row => ({ label: x.label, unitPrice: String(x.unitPrice), qty: String(x.qty || ""), unit: x.unit ?? "", perPerson: Boolean(x.perPerson) });
const blank = (): Row => ({ label: "", unitPrice: "", qty: "", unit: "名分", perPerson: false });

/** PR費用とは別にかかる費用（項目・単価・数量）の入力 */
export function ExtrasEditor({ initial, people }: { initial: ProposalExtra[]; people: number }) {
  const [rows, setRows] = useState<Row[]>(initial.length ? initial.map(toRow) : [blank()]);
  const set = (i: number, patch: Partial<Row>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  return (
    <div className="space-y-2">
      {rows.map((r, i) => {
        const qty = r.perPerson ? people : Number(r.qty) || 0;
        const amount = Math.floor((Number(r.unitPrice) || 0) * qty);
        return (
          <div key={i} className="space-y-2 rounded-xl border border-line p-2">
            <div className="grid grid-cols-2 gap-2 md:grid-cols-[2fr_1fr_0.8fr_0.8fr]">
              <label className="col-span-2 block text-xs md:col-span-1">
                <span className="mb-0.5 block font-bold">項目</span>
                <input name="extraLabel" value={r.label} onChange={(e) => set(i, { label: e.target.value })} maxLength={40} placeholder="例：商品代金" className={inputClass} />
              </label>
              <label className="block text-xs">
                <span className="mb-0.5 block font-bold">単価（税別・円）</span>
                <input name="extraUnitPrice" type="number" min={0} step={1} inputMode="numeric" value={r.unitPrice} onChange={(e) => set(i, { unitPrice: e.target.value })} placeholder="3000" className={`${inputClass} min-w-0`} />
              </label>
              <label className="block text-xs">
                <span className="mb-0.5 block font-bold">数量</span>
                <input
                  name="extraQty"
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  value={r.perPerson ? String(people) : r.qty}
                  disabled={r.perPerson}
                  onChange={(e) => set(i, { qty: e.target.value })}
                  placeholder="10"
                  className={`${inputClass} min-w-0 disabled:bg-mist`}
                />
                {r.perPerson && <input type="hidden" name="extraQty" value="" />}
              </label>
              <label className="block text-xs">
                <span className="mb-0.5 block font-bold">単位</span>
                <input name="extraUnit" value={r.unit} onChange={(e) => set(i, { unit: e.target.value })} maxLength={10} placeholder="名分・個・式" className={`${inputClass} min-w-0`} />
              </label>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-1.5 text-xs">
                <input type="hidden" name="extraPerPerson" value={r.perPerson ? "1" : ""} />
                <input type="checkbox" checked={r.perPerson} onChange={(e) => set(i, { perPerson: e.target.checked, unit: e.target.checked && !r.unit ? "名分" : r.unit })} className="accent-[var(--brand)]" />
                数量を発信者の人数に合わせる（今は{people}名。プランBはプランBの人数）
              </label>
              <span className="flex items-center gap-2 text-sm">
                {amount > 0 && <b className="num">{amount.toLocaleString("ja-JP")}円</b>}
                <button type="button" onClick={() => setRows((x) => (x.length > 1 ? x.filter((_, j) => j !== i) : [blank()]))} className={buttonClass("outline", "sm")}>
                  削除
                </button>
              </span>
            </div>
          </div>
        );
      })}
      {rows.length < 10 && (
        <button type="button" onClick={() => setRows((x) => [...x, blank()])} className={buttonClass("outline", "sm")}>
          ＋ 項目を追加
        </button>
      )}
    </div>
  );
}
