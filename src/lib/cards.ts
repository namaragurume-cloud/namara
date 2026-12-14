import type { Locale } from "@/i18n/locales";
import { getArea, getCuisine, getRating } from "./data";
import { tx } from "./l10n";
import type { Restaurant } from "./types";

/** RestaurantCard に渡す表示用ラベルを作る */
export function cardProps(r: Restaurant, locale: Locale) {
  return {
    restaurant: r,
    rating: getRating(r.id),
    labels: {
      areaName: tx(getArea(r.areaId)!.name, locale),
      cuisineNames: r.cuisineIds.map((id) => tx(getCuisine(id)!.name, locale)),
    },
    locale,
  };
}

export function mapPoints(list: Restaurant[], label: (r: Restaurant) => string) {
  return {
    points: list.map((r) => ({ id: r.id, position: r.location, label: label(r), title: r.name.en ?? r.name.ja })),
    slugs: Object.fromEntries(list.map((r) => [r.id, r.slug])),
  };
}
