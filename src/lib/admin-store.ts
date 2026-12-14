"use client";

/**
 * デモ管理画面のデータ（このブラウザの localStorage のみ）。
 * 公開サイトのデータ・データベースには一切書き込まない。
 */
import type { Locale } from "@/i18n/locales";
import { locales } from "@/i18n/locales";
import { restaurants as sampleRestaurants } from "@/data/restaurants";
import { reviews as sampleReviews } from "@/data/reviews";
import { createLocalStore } from "./local-store";
import { demoReviews, demoReviewStatus } from "./demo-store";
import type { LText, Restaurant, Review, TranslationStatus } from "./types";

/** 管理画面で編集した店舗一覧（null のあいだはサンプルデータをそのまま表示） */
export const adminRestaurants = createLocalStore<Restaurant[] | null>("sle:admin:restaurants:v1", null);

export function useAdminRestaurants(): Restaurant[] {
  return adminRestaurants.useValue() ?? sampleRestaurants;
}

export function saveRestaurant(r: Restaurant) {
  adminRestaurants.update((prev) => {
    const list = prev ?? sampleRestaurants;
    const exists = list.some((x) => x.id === r.id);
    return exists ? list.map((x) => (x.id === r.id ? r : x)) : [r, ...list];
  });
}

export function deleteRestaurant(id: string) {
  adminRestaurants.update((prev) => (prev ?? sampleRestaurants).filter((x) => x.id !== id));
}

/** エリア・料理ジャンル・発信者・特集の編集内容（キー: `${type}:${id}`） */
export type EntityPatch = { name?: LText; status?: TranslationStatus; hidden?: boolean };
export const adminEntities = createLocalStore<Record<string, EntityPatch>>("sle:admin:entities:v1", {});

export function patchEntity(key: string, patch: EntityPatch) {
  adminEntities.update((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));
}

/** 口コミ（サンプル＋このブラウザで投稿されたもの）に管理画面での状態変更を反映 */
export function useAllReviews(): Review[] {
  const local = demoReviews.useValue();
  const overrides = demoReviewStatus.useValue();
  return [...local, ...sampleReviews].map((r) => (overrides[r.id] ? { ...r, status: overrides[r.id] } : r));
}

export function setReviewStatus(id: string, status: Review["status"]) {
  demoReviewStatus.update((prev) => ({ ...prev, [id]: status }));
}

export type TState = "reviewed" | "unreviewed" | "missing";

/** 翻訳の状態：原文以外の言語ごとに、確認済み・未確認（自動翻訳）・未登録を判定 */
export function translationState(text: LText, status: TranslationStatus, locale: Exclude<Locale, "ja">): TState {
  if (!text[locale]) return "missing";
  return status[locale] === "reviewed" ? "reviewed" : "unreviewed";
}

export const targetLocales = locales.filter((l) => l !== "ja") as Exclude<Locale, "ja">[];

export function resetAdminData() {
  adminRestaurants.write(null);
  adminEntities.write({});
}
