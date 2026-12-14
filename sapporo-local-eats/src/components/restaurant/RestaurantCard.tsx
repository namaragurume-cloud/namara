import { ArrowUpRight, Languages, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { localeLabels, type Locale } from "@/i18n/locales";
import { cn, yenRange } from "@/lib/format";
import { tx } from "@/lib/l10n";
import type { RatingSummary } from "@/lib/search";
import type { Restaurant } from "@/lib/types";
import { Media } from "@/components/media/Media";
import { DemoBadge } from "@/components/ui/Badge";
import { Stars } from "@/components/ui/Stars";
import { FavoriteButton } from "./FavoriteButton";
import { GroupCapacity } from "./GroupCapacity";

export type CardLabels = { areaName: string; cuisineNames: string[] };

/** 検索結果の店舗カード（横長のリスト型）。グループ対応人数を中心に構成する */
export function RestaurantCard({
  restaurant: r,
  rating,
  labels,
  locale,
  party,
  active,
  compact,
}: {
  restaurant: Restaurant;
  rating: RatingSummary;
  labels: CardLabels;
  locale: Locale;
  party?: number;
  active?: boolean;
  compact?: boolean;
}) {
  const t = useTranslations("card");
  const d = useTranslations("demo");
  const href = `/restaurants/${r.slug}`;
  return (
    <article className={cn("group relative overflow-hidden rounded-3xl bg-white ring-1 transition-shadow", active ? "shadow-lift ring-forest/40" : "shadow-soft ring-black/5 hover:shadow-lift")}>
      <div className={cn("grid", compact ? "grid-cols-1" : "sm:grid-cols-[minmax(0,15rem)_1fr] lg:grid-cols-[minmax(0,17rem)_1fr]")}>
        <Link href={href} className="relative block" tabIndex={-1} aria-hidden>
          <Media image={r.images[0]} locale={locale} className={cn("h-full w-full", compact ? "aspect-[16/9]" : "aspect-[16/10] sm:aspect-auto sm:min-h-[15rem]")} sizes="(min-width: 640px) 17rem, 100vw" />
          {r.isDemo ? <DemoBadge label={d("store")} className="absolute left-3 top-3" /> : null}
        </Link>
        <FavoriteButton slug={r.slug} className="absolute right-3 top-3 z-10" />
        <div className="flex min-w-0 flex-col gap-3 p-4 sm:p-5">
          <div className="pr-10">
            <p className="text-xs font-medium text-ink-soft">
              {labels.cuisineNames.join(" ・ ")}
            </p>
            <h3 className="mt-1 text-lg font-bold leading-snug tracking-tight">
              <Link href={href} className="after:absolute after:inset-0 after:content-[''] hover:underline sm:after:hidden">
                {tx(r.name, locale)}
              </Link>
            </h3>
            <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-[13px] text-ink-soft">
              <MapPin size={13} aria-hidden />
              <span>{labels.areaName}</span>
              <span aria-hidden>·</span>
              <span>
                {tx(r.nearestStation, locale)}
                {r.walkMinutes ? ` ${t("walk", { count: r.walkMinutes })}` : ""}
              </span>
            </p>
            <p className="mt-1.5 flex items-center gap-1.5 text-[13px]">
              {rating.count ? (
                <>
                  <Stars value={rating.average} />
                  <span className="font-semibold">{rating.average.toFixed(1)}</span>
                  <span className="text-ink-soft">({t("reviews", { count: rating.count })})</span>
                </>
              ) : (
                <span className="text-ink-soft">{t("noReviews")}</span>
              )}
            </p>
          </div>

          <GroupCapacity group={r.group} party={party} />

          <div className="mt-auto flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[15px] font-bold">
                {yenRange(r.budget.min, r.budget.max, locale)}
                <span className="ml-1 text-xs font-normal text-ink-soft">/ {t("perPerson")}</span>
              </p>
              {r.traveler.foreignMenu === "yes" ? (
                <p className="mt-1 inline-flex items-center gap-1 text-xs text-ink-soft">
                  <Languages size={13} aria-hidden /> {t("foreignMenu")}: {r.traveler.menuLanguages.map((l) => localeLabels[l].short).join(" / ")}
                </p>
              ) : null}
            </div>
            <div className={cn("relative z-10 flex gap-2", compact && "w-full [&>a]:flex-1 [&>a]:justify-center")}>
              <Link href={`${href}#reserve`} className="inline-flex h-9 items-center gap-1 rounded-full border border-ink/15 px-3.5 text-[13px] font-semibold hover:border-ink/40">
                {t("reservation")}
              </Link>
              <Link href={href} className="inline-flex h-9 items-center gap-1 rounded-full bg-forest px-3.5 text-[13px] font-semibold text-white hover:bg-forest-800">
                {t("details")} <ArrowUpRight size={14} aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
