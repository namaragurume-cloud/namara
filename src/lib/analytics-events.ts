/**
 * 計測イベントの定義（サーバー・クライアント共通）。
 * 外部予約リンクのクリック（reservation_click）は「送客の意図」であり、実際の来店数とは区別して扱う。
 * 個人を特定する情報（氏名・メールアドレス・正確な位置情報など）は記録しない。
 */
export const eventNames = [
  "search",
  "restaurant_view",
  "reservation_click",
  "favorite_add",
  "favorite_remove",
  "language_switch",
  "article_view",
  "listing_request",
  "partner_inquiry",
  "contact_inquiry",
  "review_submit",
  "review_report",
  "share",
] as const;

export type EventName = (typeof eventNames)[number];
export type EventProps = Record<string, string | number | boolean | null | undefined>;
