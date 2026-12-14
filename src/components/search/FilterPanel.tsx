"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { localeLabels, locales } from "@/i18n/locales";
import { cn } from "@/lib/format";
import { budgetBands, dietOptions, sortOptions } from "@/lib/search";

/** URL の検索パラメーターを更新する（結果はサーバー側で再計算される） */
export function useParamUpdater() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  function update(mut: (p: URLSearchParams) => void) {
    const p = new URLSearchParams(searchParams.toString());
    mut(p);
    const qs = p.toString();
    startTransition(() => router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false }));
  }
  return { params: searchParams, update, pending };
}

function Check({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 py-2">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-[#214D3D]" />
      <span className="text-[15px] leading-snug">
        {label}
        {hint ? <span className="block text-xs text-ink-soft">{hint}</span> : null}
      </span>
    </label>
  );
}

export function FilterFields() {
  const t = useTranslations("filters");
  const ts = useTranslations("search");
  const { params, update } = useParamUpdater();
  const flag = (key: string) => params.get(key) === "1";
  const setFlag = (key: string) => (v: boolean) => update((p) => (v ? p.set(key, "1") : p.delete(key)));
  const diet = (params.get("diet") ?? "").split(",").filter(Boolean);

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-1 text-xs font-bold uppercase tracking-wider text-ink-soft">{ts("budget")}</legend>
        <div className="flex flex-wrap gap-2 pt-1">
          {[{ id: "", label: ts("anyBudget") }, ...budgetBands.map((b) => ({ id: b.id, label: ts(`budgetBands.${b.id}`) }))].map((b) => {
            const active = (params.get("budget") ?? "") === b.id;
            return (
              <button
                key={b.id || "any"}
                type="button"
                aria-pressed={active}
                onClick={() => update((p) => (b.id ? p.set("budget", b.id) : p.delete("budget")))}
                className={cn("rounded-full border px-3 py-1.5 text-[13px] font-medium", active ? "border-forest bg-forest text-white" : "border-line bg-white hover:border-ink/40")}
              >
                {b.label}
              </button>
            );
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-1 text-xs font-bold uppercase tracking-wider text-ink-soft">{t("groupSection")}</legend>
        <Check label={t("sameTable")} hint={t("sameTableHint")} checked={flag("table")} onChange={setFlag("table")} />
        <Check label={t("privateRoom")} checked={flag("room")} onChange={setFlag("room")} />
        <Check label={t("buyout")} checked={flag("buyout")} onChange={setFlag("buyout")} />
        <Check label={t("kids")} checked={flag("kids")} onChange={setFlag("kids")} />
      </fieldset>
      <fieldset>
        <legend className="mb-1 text-xs font-bold uppercase tracking-wider text-ink-soft">{t("travelerSection")}</legend>
        <Check label={t("foreignMenu")} checked={flag("menu")} onChange={setFlag("menu")} />
        <Check label={t("cashless")} checked={flag("cashless")} onChange={setFlag("cashless")} />
        <label className="mt-2 block">
          <span className="text-[15px]">{t("lang")}</span>
          <select value={params.get("lang") ?? ""} onChange={(e) => update((p) => (e.target.value ? p.set("lang", e.target.value) : p.delete("lang")))} className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-3 text-[15px]">
            <option value="">{t("langAny")}</option>
            {locales
              .filter((l) => l !== "ja")
              .map((l) => (
                <option key={l} value={l}>
                  {localeLabels[l].native}
                </option>
              ))}
          </select>
        </label>
      </fieldset>
      <fieldset>
        <legend className="mb-1 text-xs font-bold uppercase tracking-wider text-ink-soft">{t("diet")}</legend>
        {dietOptions.map((d) => (
          <Check
            key={d}
            label={t(d)}
            checked={diet.includes(d)}
            onChange={(v) =>
              update((p) => {
                const next = v ? [...diet, d] : diet.filter((x) => x !== d);
                if (next.length) p.set("diet", next.join(","));
                else p.delete("diet");
              })
            }
          />
        ))}
        <p className="mt-2 text-xs leading-relaxed text-ink-soft">{t("unknownNote")}</p>
      </fieldset>
    </div>
  );
}

export function FilterDrawerButton({ activeCount, resultCount }: { activeCount: number; resultCount: number }) {
  const ts = useTranslations("search");
  const [open, setOpen] = useState(false);
  const { update } = useParamUpdater();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="inline-flex h-10 items-center gap-2 rounded-full border border-ink/15 bg-white px-4 text-sm font-semibold hover:border-ink/40">
        <SlidersHorizontal size={16} aria-hidden />
        {ts("filters")}
        {activeCount > 0 ? <span className="rounded-full bg-forest px-1.5 text-[11px] leading-5 text-white">{activeCount}</span> : null}
      </button>
      <dialog
        ref={dialogRef}
        onClose={() => setOpen(false)}
        className="m-0 ml-auto h-dvh max-h-dvh w-full max-w-md bg-cream p-0 backdrop:bg-black/40 sm:rounded-l-3xl"
        aria-label={ts("filters")}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <p className="text-lg font-bold">{ts("filters")}</p>
            <button type="button" onClick={() => setOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-ink/5" aria-label="Close">
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-5">
            <FilterFields />
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-line bg-white px-5 py-4">
            <button
              type="button"
              onClick={() =>
                update((p) => {
                  ["budget", "room", "buyout", "table", "kids", "menu", "lang", "diet", "cashless"].forEach((k) => p.delete(k));
                })
              }
              className="text-sm font-semibold underline underline-offset-4"
            >
              {ts("clear")}
            </button>
            <button type="button" onClick={() => setOpen(false)} className="inline-flex h-11 items-center rounded-full bg-forest px-6 text-sm font-bold text-white">
              {ts("apply", { count: resultCount })}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}

export function SortSelect() {
  const ts = useTranslations("search");
  const { params, update } = useParamUpdater();
  return (
    <label className="inline-flex items-center gap-2 text-sm">
      <span className="text-ink-soft">{ts("sort")}</span>
      <select
        value={params.get("sort") ?? "match"}
        onChange={(e) => update((p) => (e.target.value === "match" ? p.delete("sort") : p.set("sort", e.target.value)))}
        className="h-10 rounded-full border border-ink/15 bg-white px-3 text-sm font-semibold"
      >
        {sortOptions.map((s) => (
          <option key={s} value={s}>
            {ts(`sortOptions.${s}`)}
          </option>
        ))}
      </select>
    </label>
  );
}

export function ClearFiltersButton() {
  const ts = useTranslations("search");
  const { update } = useParamUpdater();
  return (
    <button
      type="button"
      onClick={() => update((p) => ["budget", "room", "buyout", "table", "kids", "menu", "lang", "diet", "cashless"].forEach((k) => p.delete(k)))}
      className="text-sm font-semibold text-forest underline underline-offset-4"
    >
      {ts("clear")}
    </button>
  );
}
