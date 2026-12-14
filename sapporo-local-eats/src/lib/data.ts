/**
 * データ取得の窓口。
 * 現在はローカルのサンプルデータ（src/data）を返す。Supabase に移行する場合は、
 * この関数群の中身を Supabase からの取得に置き換えれば、画面側の変更は不要な構成にしている。
 */
import { areas } from "@/data/areas";
import { articles } from "@/data/articles";
import { creators, recommendations } from "@/data/creators";
import { cuisines } from "@/data/cuisines";
import { restaurants } from "@/data/restaurants";
import { reviews } from "@/data/reviews";
import { ratingSummary } from "./search";

export const getRestaurants = () => restaurants.filter((r) => r.published);
export const getRestaurant = (slug: string) => restaurants.find((r) => r.slug === slug && r.published);
export const getRestaurantById = (id: string) => restaurants.find((r) => r.id === id);

export const getAreas = () => areas;
export const getArea = (slugOrId: string) => areas.find((a) => a.slug === slugOrId || a.id === slugOrId);

export const getCuisines = () => cuisines;
export const getCuisine = (slugOrId: string) => cuisines.find((c) => c.slug === slugOrId || c.id === slugOrId);

export const getApprovedReviews = (restaurantId?: string) =>
  reviews.filter((r) => r.status === "approved" && (!restaurantId || r.restaurantId === restaurantId)).sort((a, b) => b.date.localeCompare(a.date));
export const getAllReviews = () => reviews;
export const getRating = (restaurantId: string) => ratingSummary(reviews, restaurantId);

export const getCreators = () => creators;
export const getCreator = (slug: string) => creators.find((c) => c.slug === slug);
export const getCreatorById = (id: string) => creators.find((c) => c.id === id);
export const getRecommendations = () => recommendations;
export const getRecommendationsFor = (restaurantId: string) => recommendations.filter((r) => r.restaurantId === restaurantId);
export const getRecommendationsBy = (creatorId: string) => recommendations.filter((r) => r.creatorId === creatorId);

export const getArticles = () => [...articles].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
export const getArticle = (slug: string) => articles.find((a) => a.slug === slug);

export function getNearby(restaurantId: string, limit = 4) {
  const base = getRestaurantById(restaurantId);
  if (!base) return [];
  return getRestaurants()
    .filter((r) => r.id !== base.id)
    .map((r) => ({
      r,
      score: (r.areaId === base.areaId ? 2 : 0) + (r.cuisineIds.some((c) => base.cuisineIds.includes(c)) ? 1 : 0),
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.r.slug.localeCompare(b.r.slug))
    .slice(0, limit)
    .map((x) => x.r);
}
