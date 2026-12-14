"use client";

/**
 * お気に入り（ログイン不要・localStorage 保存）。
 * 将来ユーザーアカウントと連携する場合は、ログイン時にこの一覧をサーバーへ同期する。
 */
import { createLocalStore } from "./local-store";
import { track } from "./analytics-client";

export type FavoriteEntry = { slug: string; addedAt: string };

const store = createLocalStore<FavoriteEntry[]>("sle:favorites:v1", []);

export const useFavorites = store.useValue;

export function isFavorite(list: FavoriteEntry[], slug: string) {
  return list.some((f) => f.slug === slug);
}

export function toggleFavorite(slug: string) {
  const list = store.read();
  if (isFavorite(list, slug)) {
    store.write(list.filter((f) => f.slug !== slug));
    track("favorite_remove", { restaurant: slug });
  } else {
    store.write([{ slug, addedAt: new Date().toISOString() }, ...list]);
    track("favorite_add", { restaurant: slug });
  }
}

export function addFavorites(slugs: string[]) {
  store.update((list) => {
    const existing = new Set(list.map((f) => f.slug));
    const now = new Date().toISOString();
    return [...slugs.filter((s) => !existing.has(s)).map((slug) => ({ slug, addedAt: now })), ...list];
  });
}

export function clearFavorites() {
  store.write([]);
}
