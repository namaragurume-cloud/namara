"use client";

import { ChevronDown, MapPin, Minus, Plus, Search, Users, UtensilsCrossed, Wallet } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { track } from "@/lib/analytics-client";
import { cn } from "@/lib/format";
import { tx } from "@/lib/l10n";
import { budgetBands, filtersToParams, PARTY_MAX, type BudgetBand, type SearchFilters } from "@/lib/search";
import type { Area, Cuisine } from "@/lib/types";

type Props = {
  areas: Pick<Area, "id" | "name">[];
  cuisines: Pick<Cuisine, "id" | "name">[];
  initial?: Partial<SearchFilters>;
  /** hero: トップページの大きなフォーム / bar: 検索結果ページ上部 */
  variant?: "hero" | "bar";
  /** 検索時に引き継ぐ詳細条件 */
  keep?: Partial<SearchFilters>;
};

export function SearchForm({ areas, cuisines, initial = {}, variant = "hero", keep = {} }: Props) {
  const t = useTranslations("search");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const [party, setParty] = useState<number | undefined>(initial.party ?? (variant === "hero" ? 8 : undefined));
  const [area, setArea] = useState(initial.area ?? "");
  const [cuisine, setCuisine] = useState(initial.cuisine ?? "");
  const [budget, setBudget] = useState<BudgetBand | "">(initial.budget ?? "");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const filters: Partial<SearchFilters> = { ...keep, party, area: area || undefined, cuisine: cuisine || undefined, budget: budget || undefined };
    track("search", { party: party ?? null, area: area || null, cuisine: cuisine || null, budget: budget || null, source: variant });
    const qs = filtersToParams(filters).toString();
    router.push(`/search${qs ? `?${qs}` : ""}`);
  }

  const step = (d: number) => setParty((p) => Math.max(1, Math.min(PARTY_MAX, (p ?? 2) + d)));
  const partyLabel = party ? (party >= PARTY_MAX ? t("partyPlus") : t("people", { count: party })) : t("partyAny");
  const hero = variant === "hero";

  const fieldBox = cn("relative flex min-w-0 flex-col justify-center", hero ? "px-5 py-3.5" : "px-4 py-2.5");
  const label = "flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-soft";
  const select = cn("w-full cursor-pointer appearance-none bg-transparent pr-6 font-semibold text-ink outline-none", hero ? "mt-1 text-[16px]" : "mt-0.5 text-[15px]");

  return (
    <form onSubmit={submit} role="search" aria-label={t("submit")} className={cn("w-full rounded-[28px] bg-white", hero ? "shadow-lift ring-1 ring-black/5" : "shadow-soft ring-1 ring-black/5")}>
      <div className={cn("grid", hero ? "grid-cols-1 md:grid-cols-[1.35fr_1fr_1fr_1fr_auto]" : "grid-cols-2 md:grid-cols-[1.3fr_1fr_1fr_1fr_auto]")}>
        {/* 人数（最重要の項目） */}
        <div className={cn(fieldBox, "col-span-2 rounded-t-[28px] bg-forest-50 md:col-span-1 md:rounded-l-[28px] md:rounded-tr-none")}>
          <span id="party-label" className={cn(label, "text-forest")}>
            <Users size={13} aria-hidden /> {t("party")}
          </span>
          <div className="mt-1 flex items-center justify-between gap-2">
            <button type="button" onClick={() => step(-1)} disabled={!party || party <= 1} aria-label="−1" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-forest/25 bg-white text-forest hover:border-forest disabled:opacity-40">
              <Minus size={16} />
            </button>
            <div className="relative min-w-0 flex-1 text-center">
              <select
                aria-labelledby="party-label"
                value={party ?? ""}
                onChange={(e) => setParty(e.target.value ? Number(e.target.value) : undefined)}
                className={cn("w-full cursor-pointer appearance-none bg-transparent text-center font-bold text-forest outline-none", hero ? "text-2xl" : "text-lg")}
              >
                {!hero ? <option value="">{t("partyAny")}</option> : null}
                {Array.from({ length: PARTY_MAX }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n >= PARTY_MAX ? t("partyPlus") : t("people", { count: n })}
                  </option>
                ))}
              </select>
              <span className="sr-only" aria-live="polite">{partyLabel}</span>
            </div>
            <button type="button" onClick={() => step(1)} disabled={party !== undefined && party >= PARTY_MAX} aria-label="+1" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-forest/25 bg-white text-forest hover:border-forest disabled:opacity-40">
              <Plus size={16} />
            </button>
          </div>
        </div>

        <label className={cn(fieldBox, "border-t border-line md:border-l md:border-t-0")}>
          <span className={label}>
            <MapPin size={13} aria-hidden /> {t("area")}
          </span>
          <select value={area} onChange={(e) => setArea(e.target.value)} className={select}>
            <option value="">{t("anyArea")}</option>
            {areas.map((a) => (
              <option key={a.id} value={a.id}>
                {tx(a.name, locale)}
              </option>
            ))}
          </select>
          <ChevronDown size={16} className="pointer-events-none absolute bottom-4 right-4 text-ink-soft" aria-hidden />
        </label>

        <label className={cn(fieldBox, "border-l border-t border-line md:border-t-0")}>
          <span className={label}>
            <UtensilsCrossed size={13} aria-hidden /> {t("cuisine")}
          </span>
          <select value={cuisine} onChange={(e) => setCuisine(e.target.value)} className={select}>
            <option value="">{t("anyCuisine")}</option>
            {cuisines.map((c) => (
              <option key={c.id} value={c.id}>
                {tx(c.name, locale)}
              </option>
            ))}
          </select>
          <ChevronDown size={16} className="pointer-events-none absolute bottom-4 right-4 text-ink-soft" aria-hidden />
        </label>

        <label className={cn(fieldBox, "col-span-2 border-t border-line md:col-span-1 md:border-l md:border-t-0")}>
          <span className={label}>
            <Wallet size={13} aria-hidden /> {t("budget")}
          </span>
          <select value={budget} onChange={(e) => setBudget(e.target.value as BudgetBand | "")} className={select}>
            <option value="">{t("anyBudget")}</option>
            {budgetBands.map((b) => (
              <option key={b.id} value={b.id}>
                {t(`budgetBands.${b.id}`)}
              </option>
            ))}
          </select>
          <ChevronDown size={16} className="pointer-events-none absolute bottom-4 right-4 text-ink-soft" aria-hidden />
        </label>

        <div className={cn("col-span-2 flex items-center md:col-span-1", hero ? "p-3" : "p-2")}>
          <button type="submit" className={cn("inline-flex w-full items-center justify-center gap-2 rounded-full bg-terra-600 font-bold text-white transition-colors hover:bg-[#9e4f30]", hero ? "h-14 px-7 text-[17px]" : "h-12 px-6 text-[15px]")}>
            <Search size={hero ? 20 : 18} aria-hidden />
            <span>{t("submit")}</span>
          </button>
        </div>
      </div>
    </form>
  );
}
