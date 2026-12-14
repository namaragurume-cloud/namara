"use client";

import { useState } from "react";
import { localeLabels, locales } from "@/i18n/locales";
import { entityMeta, entityRows, type EntityRow, type EntityType } from "@/lib/admin-entities";
import { adminEntities, patchEntity, targetLocales, translationState } from "@/lib/admin-store";
import type { LText } from "@/lib/types";
import { Field, PageTitle, StateChip, StatusPill, btn, inputCls } from "./ui";

export function useEntityRows(type: EntityType): EntityRow[] {
  const patches = adminEntities.useValue();
  return entityRows(type).map((row) => {
    const p = patches[`${type}:${row.id}`];
    return p ? { ...row, name: p.name ?? row.name, status: { ...row.status, ...p.status }, hidden: p.hidden } : row;
  }) as (EntityRow & { hidden?: boolean })[];
}

export function EntityAdmin({ type }: { type: EntityType }) {
  const meta = entityMeta[type];
  const rows = useEntityRows(type) as (EntityRow & { hidden?: boolean })[];
  const [editing, setEditing] = useState<string | null>(null);
  return (
    <div>
      <PageTitle title={meta.title} lead={meta.lead} actions={<a href={meta.publicPath} target="_blank" rel="noreferrer" className={btn("ghost")}>公開ページ</a>} />
      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-cream text-left text-xs text-ink-soft">
            <tr>
              <th className="px-4 py-3 font-semibold">名称</th>
              <th className="px-3 font-semibold">スラッグ</th>
              {targetLocales.map((l) => <th key={l} className="px-2 font-semibold">{localeLabels[l].short}</th>)}
              <th className="px-3 font-semibold">表示</th>
              <th className="px-3"><span className="sr-only">操作</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <FragmentRow key={row.id} type={type} row={row} open={editing === row.id} onToggle={() => setEditing(editing === row.id ? null : row.id)} />
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-ink-soft">名称の編集・表示切り替えはこのブラウザ内のデモです。本番では Supabase の各テーブル（{type}, {type.replace(/s$/, "")}_translations）に保存します。</p>
    </div>
  );
}

function FragmentRow({ type, row, open, onToggle }: { type: EntityType; row: EntityRow & { hidden?: boolean }; open: boolean; onToggle: () => void }) {
  const [name, setName] = useState<LText>(row.name);
  const key = `${type}:${row.id}`;
  return (
    <>
      <tr className="align-top">
        <td className="px-4 py-3">
          <p className="font-semibold">{row.name.ja}</p>
          <div className="mt-0.5 flex flex-wrap gap-1 text-xs text-ink-soft">
            {row.name.en}
            {row.partner ? <StatusPill tone="ok">コンテンツパートナー</StatusPill> : null}
            {row.isDemo ? <StatusPill tone="terra">デモ</StatusPill> : null}
            {row.extra ? <span>{row.extra}</span> : null}
          </div>
        </td>
        <td className="px-3 py-3 font-mono text-xs">{row.slug}</td>
        {targetLocales.map((l) => (
          <td key={l} className="px-2 py-3"><StateChip state={translationState(row.body, row.status, l)} short /></td>
        ))}
        <td className="px-3 py-3">
          <label className="inline-flex items-center gap-1.5 text-xs">
            <input type="checkbox" className="accent-forest" checked={!row.hidden} onChange={(e) => patchEntity(key, { hidden: !e.target.checked })} />
            {row.hidden ? "非表示" : "表示"}
          </label>
        </td>
        <td className="px-3 py-3 text-right"><button type="button" className={btn()} aria-expanded={open} onClick={onToggle}>{open ? "閉じる" : "名称を編集"}</button></td>
      </tr>
      {open ? (
        <tr>
          <td colSpan={4 + targetLocales.length} className="bg-cream/50 px-4 py-4">
            <div className="grid gap-3 md:grid-cols-5">
              {locales.map((l) => (
                <Field key={l} label={localeLabels[l].native}>
                  <input className={inputCls} value={(l === "ja" ? name.ja : name[l]) ?? ""} onChange={(e) => setName((p) => ({ ...p, [l]: e.target.value }))} />
                </Field>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <button type="button" className={btn("primary")} disabled={!name.ja} onClick={() => { patchEntity(key, { name }); onToggle(); }}>保存（このブラウザ）</button>
            </div>
          </td>
        </tr>
      ) : null}
    </>
  );
}
