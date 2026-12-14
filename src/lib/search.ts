/**
 * 店舗検索のロジック（サーバー・クライアント・テストで共通利用する純粋関数）。
 *
 * 方針
 * - 条件に一致しない店舗は結果に混ぜない（すべての条件を AND で判定）
 * - 「未確認（unknown）」は対応していると断定できないため、条件指定時は一致扱いにしない
 * - 広告料金による優先順位は設けない
 */
import type { Locale } from "@/i18n/locales";
import { locales } from "@/i18n/locales";
import type { Restaurant, Review } from "./types";

export const PARTY_MAX = 21; // 21 = 「21人以上」

export const budgetBands = [
  { id: "u2000", min: 0, max: 2000 },
  { id: "2000-4000", min: 2000, max: 4000 },
  { id: "4000-6000", min: 4000, max: 6000 },
  { id: "6000-10000", min: 6000, max: 10000 },
  { id: "10000plus", min: 10000, max: Infinity },
] as const;
export type BudgetBand = (typeof budgetBands)[number]["id"];

export const dietOptions = ["vegetarian", "vegan", "halal"] as const;
export type DietOption = (typeof dietOptions)[number];

export const sortOptions = ["match", "rating", "price_asc", "price_desc"] as const;
export type SortOption = (typeof sortOptions)[number];

/** 人数別おすすめの区分（トップページ） */
export const partyBuckets = [
  { id: "1-4", min: 1, max: 4, party: 4 },
  { id: "5-8", min: 5, max: 8, party: 8 },
  { id: "9-12", min: 9, max: 12, party: 12 },
  { id: "13-20", min: 13, max: 20, party: 20 },
  { id: "21plus", min: 21, max: null, party: 21 },
] as const;

export type SearchFilters = {
  party?: number;
  area?: string;
  cuisine?: string;
  budget?: BudgetBand;
  privateRoom?: boolean;
  buyout?: boolean;
  sameTable?: boolean;
  kids?: boolean;
  foreignMenu?: boolean;
  lang?: Exclude<Locale, "ja">;
  diet?: DietOption[];
  cashless?: boolean;
  sort: SortOption;
};

/** URL の検索パラメーター名（共有・言語切り替え時の引き継ぎに使う） */
export const paramKeys = ["party", "area", "cuisine", "budget", "room", "buyout", "table", "kids", "menu", "lang", "diet", "cashless", "sort"] as const;

type RawParams = Record<string, string | string[] | undefined>;

function first(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}
const flag = (v: string | string[] | undefined) => first(v) === "1";

export function parseFilters(raw: RawParams): SearchFilters {
  const partyNum = Number(first(raw.party));
  const party = Number.isInteger(partyNum) && partyNum >= 1 ? Math.min(partyNum, PARTY_MAX) : undefined;
  const budget = budgetBands.find((b) => b.id === first(raw.budget))?.id;
  const lang = first(raw.lang);
  const dietRaw = first(raw.diet);
  const diet = dietRaw ? (dietRaw.split(",").filter((d): d is DietOption => (dietOptions as readonly string[]).includes(d))) : undefined;
  const sort = (sortOptions as readonly string[]).includes(first(raw.sort) ?? "") ? (first(raw.sort) as SortOption) : "match";
  return {
    party,
    area: first(raw.area) || undefined,
    cuisine: first(raw.cuisine) || undefined,
    budget,
    privateRoom: flag(raw.room) || undefined,
    buyout: flag(raw.buyout) || undefined,
    sameTable: flag(raw.table) || undefined,
    kids: flag(raw.kids) || undefined,
    foreignMenu: flag(raw.menu) || undefined,
    lang: lang && lang !== "ja" && (locales as readonly string[]).includes(lang) ? (lang as Exclude<Locale, "ja">) : undefined,
    diet: diet && diet.length ? diet : undefined,
    cashless: flag(raw.cashless) || undefined,
    sort,
  };
}

export function filtersToParams(f: Partial<SearchFilters>): URLSearchParams {
  const p = new URLSearchParams();
  if (f.party) p.set("party", String(f.party));
  if (f.area) p.set("area", f.area);
  if (f.cuisine) p.set("cuisine", f.cuisine);
  if (f.budget) p.set("budget", f.budget);
  if (f.privateRoom) p.set("room", "1");
  if (f.buyout) p.set("buyout", "1");
  if (f.sameTable) p.set("table", "1");
  if (f.kids) p.set("kids", "1");
  if (f.foreignMenu) p.set("menu", "1");
  if (f.lang) p.set("lang", f.lang);
  if (f.diet?.length) p.set("diet", f.diet.join(","));
  if (f.cashless) p.set("cashless", "1");
  if (f.sort && f.sort !== "match") p.set("sort", f.sort);
  return p;
}

/** 店舗が条件に一致するか */
export function matches(r: Restaurant, f: SearchFilters): boolean {
  const g = r.group;
  const tr = r.traveler;
  const party = f.party;
  if (party && party > 1) {
    if (g.maxGroup === null || g.maxGroup < party) return false;
  }
  if (f.area && r.areaId !== f.area) return false;
  if (f.cuisine && !r.cuisineIds.includes(f.cuisine)) return false;
  if (f.budget) {
    const band = budgetBands.find((b) => b.id === f.budget)!;
    // 店舗の予算帯と選択した予算帯が重なっていれば一致
    if (!(r.budget.min < band.max && r.budget.max > band.min)) return false;
  }
  if (f.privateRoom) {
    if (g.privateRoom !== "yes") return false;
    if (party && g.privateRoomCapacity && g.privateRoomCapacity.max < party) return false;
  }
  if (f.buyout && g.fullBuyout !== "yes") return false;
  if (f.sameTable) {
    if (g.maxSameTable === null) return false;
    if (g.maxSameTable < (party ?? 2)) return false;
  }
  if (f.kids && tr.kidsFriendly !== "yes") return false;
  if (f.foreignMenu && tr.foreignMenu !== "yes") return false;
  if (f.lang && !tr.menuLanguages.includes(f.lang) && !tr.staffLanguages.includes(f.lang)) return false;
  if (f.diet?.some((d) => tr[d] !== "yes")) return false;
  if (f.cashless && tr.creditCard !== "yes" && tr.qrPayment !== "yes") return false;
  return true;
}

export type RatingSummary = { average: number; count: number };

export function ratingSummary(reviews: Review[], restaurantId: string): RatingSummary {
  const list = reviews.filter((rv) => rv.restaurantId === restaurantId && rv.status === "approved");
  if (!list.length) return { average: 0, count: 0 };
  const avg = list.reduce((s, rv) => s + rv.rating, 0) / list.length;
  return { average: Math.round(avg * 10) / 10, count: list.length };
}

/**
 * 条件一致度のスコア。
 * 人数に対して受け入れ人数が「ちょうどよい」店、全員が同じテーブルに座れる店、
 * 個室の人数が合う店、外国語メニューがある店を上位にする。広告や掲載料は考慮しない。
 */
export function matchScore(r: Restaurant, f: SearchFilters, rating: RatingSummary): number {
  let score = 0;
  const party = f.party ?? 0;
  const g = r.group;
  if (party > 1 && g.maxGroup) {
    // 収容人数が人数の 1〜2.5 倍程度なら高評価（大きすぎる会場は少し下げる）
    const ratio = g.maxGroup / party;
    score += ratio <= 2.5 ? 30 : ratio <= 5 ? 20 : 10;
    if (g.maxSameTable && g.maxSameTable >= party) score += 25;
    if (g.privateRoom === "yes" && g.privateRoomCapacity && g.privateRoomCapacity.min <= party && party <= g.privateRoomCapacity.max) score += 15;
    if (party >= 8 && g.groupCourse === "yes") score += 10;
  }
  if (r.traveler.foreignMenu === "yes") score += 8;
  if (r.traveler.photoMenu === "yes") score += 4;
  score += rating.average * 2 + Math.min(rating.count, 10) * 0.5;
  return score;
}

export type SearchResult = { restaurant: Restaurant; rating: RatingSummary; score: number };

export function search(all: Restaurant[], reviews: Review[], f: SearchFilters): SearchResult[] {
  const results = all
    .filter((r) => r.published && matches(r, f))
    .map((restaurant) => {
      const rating = ratingSummary(reviews, restaurant.id);
      return { restaurant, rating, score: matchScore(restaurant, f, rating) };
    });
  const byName = (a: SearchResult, b: SearchResult) => a.restaurant.slug.localeCompare(b.restaurant.slug);
  switch (f.sort) {
    case "rating":
      return results.sort((a, b) => b.rating.average - a.rating.average || b.rating.count - a.rating.count || byName(a, b));
    case "price_asc":
      return results.sort((a, b) => a.restaurant.budget.min - b.restaurant.budget.min || byName(a, b));
    case "price_desc":
      return results.sort((a, b) => b.restaurant.budget.max - a.restaurant.budget.max || byName(a, b));
    default:
      return results.sort((a, b) => b.score - a.score || byName(a, b));
  }
}

/** 条件を外すと何件になるか（0件時の「条件をゆるめる」提案に使う） */
export type Relaxation = { key: keyof SearchFilters | "party-lower"; filters: SearchFilters; count: number };

export function suggestRelaxations(all: Restaurant[], reviews: Review[], f: SearchFilters): Relaxation[] {
  const out: Relaxation[] = [];
  const keys: (keyof SearchFilters)[] = ["area", "cuisine", "budget", "privateRoom", "buyout", "sameTable", "kids", "foreignMenu", "lang", "diet", "cashless"];
  for (const key of keys) {
    if (f[key] === undefined) continue;
    const next = { ...f, [key]: undefined } as SearchFilters;
    const count = search(all, reviews, next).length;
    if (count > 0) out.push({ key, filters: next, count });
  }
  if (f.party && f.party > 4) {
    // 人数を分けて予約する提案（半分の人数で検索）
    const next = { ...f, party: Math.ceil(f.party / 2) };
    const count = search(all, reviews, next).length;
    if (count > 0) out.push({ key: "party-lower", filters: next, count });
  }
  return out.sort((a, b) => b.count - a.count).slice(0, 4);
}

export function activeFilterCount(f: SearchFilters): number {
  return [f.budget, f.privateRoom, f.buyout, f.sameTable, f.kids, f.foreignMenu, f.lang, f.cashless].filter(Boolean).length + (f.diet?.length ?? 0);
}
