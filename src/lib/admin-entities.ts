import { areas } from "@/data/areas";
import { articles } from "@/data/articles";
import { creators } from "@/data/creators";
import { cuisines } from "@/data/cuisines";
import type { LText, TranslationStatus } from "./types";

export type EntityType = "areas" | "cuisines" | "creators" | "articles";

export type EntityRow = { id: string; slug: string; name: LText; body: LText; status: TranslationStatus; isDemo?: boolean; partner?: boolean; extra?: string };

export const entityMeta: Record<EntityType, { title: string; lead: string; publicPath: string }> = {
  areas: { title: "エリア管理", lead: "検索・エリアページに表示するエリアです。地域（小樽・函館・旭川など）の追加は regions データで管理します。", publicPath: "/ja/areas" },
  cuisines: { title: "料理ジャンル管理", lead: "検索条件とジャンルページに表示する料理ジャンルです。", publicPath: "/ja/cuisines" },
  creators: { title: "発信者管理", lead: "掲載には本人の承諾が必要です。動画は利用許諾を得たもののみ表示します。", publicPath: "/ja/creators" },
  articles: { title: "特集記事管理", lead: "特集記事の名称・翻訳状況・表示を管理します。", publicPath: "/ja/features" },
};

export function entityRows(type: EntityType): EntityRow[] {
  switch (type) {
    case "areas":
      return areas.map((a) => ({ id: a.id, slug: a.slug, name: a.name, body: a.summary, status: a.translationStatus }));
    case "cuisines":
      return cuisines.map((c) => ({ id: c.id, slug: c.slug, name: c.name, body: c.description, status: c.translationStatus }));
    case "creators":
      return creators.map((c) => ({ id: c.id, slug: c.slug, name: c.name, body: c.bio, status: c.translationStatus, isDemo: c.isDemo, partner: c.partner }));
    case "articles":
      return articles.map((a) => ({ id: a.id, slug: a.slug, name: a.title, body: a.lead, status: a.translationStatus, isDemo: a.isDemo, extra: a.publishedAt }));
  }
}
