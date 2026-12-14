"use client";

import { List, Map as MapIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import type { Locale } from "@/i18n/locales";
import { cn } from "@/lib/format";
import type { RatingSummary } from "@/lib/search";
import type { LatLng, Restaurant } from "@/lib/types";
import { RestaurantCard, type CardLabels } from "@/components/restaurant/RestaurantCard";
import { useParamUpdater } from "./FilterPanel";

const MapView = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => <div className="flex h-full w-full items-center justify-center bg-cream-200 text-sm text-ink-soft">…</div>,
});

export type ResultItem = { restaurant: Restaurant; rating: RatingSummary; labels: CardLabels };

export function ViewToggle({ view }: { view: "list" | "map" }) {
  const t = useTranslations("search");
  const { update } = useParamUpdater();
  const item = (v: "list" | "map", Icon: typeof List, label: string) => (
    <button
      type="button"
      aria-pressed={view === v}
      onClick={() => update((p) => (v === "list" ? p.delete("view") : p.set("view", v)))}
      className={cn("inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold transition-colors", view === v ? "bg-forest text-white" : "text-ink hover:bg-ink/5")}
    >
      <Icon size={16} aria-hidden /> {label}
    </button>
  );
  return (
    <div className="inline-flex rounded-full border border-ink/15 bg-white p-0.5" role="group" aria-label={`${t("list")} / ${t("map")}`}>
      {item("list", List, t("list"))}
      {item("map", MapIcon, t("map"))}
    </div>
  );
}

export function ResultsView({ items, party, view, center }: { items: ResultItem[]; party?: number; view: "list" | "map"; center: LatLng }) {
  const locale = useLocale() as Locale;
  const tc = useTranslations("card");
  const [active, setActive] = useState<string | null>(null);

  const points = items.map(({ restaurant: r }) => ({
    id: r.id,
    position: r.location,
    label: r.group.maxGroup !== null ? tc("maxGroup", { count: r.group.maxGroup }) : "?",
    title: r.name.en ?? r.name.ja,
  }));

  function select(id: string) {
    setActive(id);
    document.getElementById(`card-${id}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  const list = (compact: boolean) => (
    <ol className="space-y-4">
      {items.map((it) => (
        <li key={it.restaurant.id} id={`card-${it.restaurant.id}`} onMouseEnter={() => setActive(it.restaurant.id)} onFocus={() => setActive(it.restaurant.id)} className="scroll-mt-28">
          <RestaurantCard restaurant={it.restaurant} rating={it.rating} labels={it.labels} locale={locale} party={party} active={view === "map" && active === it.restaurant.id} compact={compact} />
        </li>
      ))}
    </ol>
  );

  if (view === "list") return list(false);

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="order-2 lg:order-1">{list(true)}</div>
      <div className="order-1 lg:order-2">
        <div className="sticky top-20 h-[58vh] overflow-hidden rounded-3xl ring-1 ring-black/10 lg:h-[calc(100dvh-7rem)]">
          <MapView points={points} center={center} activeId={active} onSelect={select} />
        </div>
      </div>
    </div>
  );
}
