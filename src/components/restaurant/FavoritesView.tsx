"use client";

import { Heart, Share2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { track } from "@/lib/analytics-client";
import { addFavorites, clearFavorites, useFavorites } from "@/lib/favorites";
import type { RatingSummary } from "@/lib/search";
import type { Restaurant } from "@/lib/types";
import { buttonClass } from "@/components/ui/button";
import { RestaurantCard, type CardLabels } from "./RestaurantCard";

type Item = { restaurant: Restaurant; rating: RatingSummary; labels: CardLabels };

export function FavoritesView({ items }: { items: Item[] }) {
  const t = useTranslations("favorites");
  const locale = useLocale() as Locale;
  const favs = useFavorites();
  const sp = useSearchParams();
  const [copied, setCopied] = useState(false);
  const bySlug = new Map(items.map((i) => [i.restaurant.slug, i]));
  const shared = (sp.get("list") ?? "").split(",").filter((s) => bySlug.has(s));
  const mine = favs.map((f) => bySlug.get(f.slug)).filter((x): x is Item => !!x);

  async function share() {
    const url = `${location.origin}/${locale}/favorites?list=${mine.map((i) => i.restaurant.slug).join(",")}`;
    track("share", { target: "favorites", count: mine.length });
    if (navigator.share) {
      try {
        await navigator.share({ title: "SAPPORO LOCAL EATS", url });
        return;
      } catch {
        /* キャンセル時はコピーにフォールバック */
      }
    }
    await navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-12">
      {shared.length ? (
        <section className="rounded-3xl bg-forest-50 p-5 ring-1 ring-forest/15">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-forest">{t("sharedTitle")}</h2>
            <button type="button" onClick={() => addFavorites(shared)} className={buttonClass("forest", "sm")}>
              <Heart size={15} aria-hidden /> {t("saveShared")}
            </button>
          </div>
          <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {shared.map((s) => {
              const it = bySlug.get(s)!;
              return (
                <li key={s}>
                  <RestaurantCard {...it} locale={locale} compact />
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
      {mine.length === 0 ? (
        <div className="rounded-3xl bg-white px-6 py-14 text-center ring-1 ring-black/5">
          <Heart size={40} className="mx-auto text-terra" aria-hidden />
          <h2 className="mt-4 text-xl font-bold">{t("empty")}</h2>
          <p className="mt-2 text-sm text-ink-soft">{t("emptyLead")}</p>
          <Link href="/search" className={buttonClass("primary", "md", "mt-6")}>
            {t("browse")}
          </Link>
        </div>
      ) : (
        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="font-semibold">{t("count", { count: mine.length })}</p>
            <div className="flex gap-2">
              <button type="button" onClick={share} className={buttonClass("outline", "sm")}>
                <Share2 size={15} aria-hidden /> {copied ? t("copied") : t("share")}
              </button>
              <button type="button" onClick={() => confirm(t("clearAll") + "?") && clearFavorites()} className={buttonClass("ghost", "sm")}>
                {t("clearAll")}
              </button>
            </div>
          </div>
          <ul className="space-y-4">
            {mine.map((it) => (
              <li key={it.restaurant.id}>
                <RestaurantCard {...it} locale={locale} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
