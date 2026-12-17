import type { Assignment, Campaign, CampaignLocation, Restaurant } from "./types";

/** 撮影する店舗を発信者に選んでもらう案件か（選択肢が2つ以上） */
export const hasLocations = (c: Pick<Campaign, "locations">) => (c.locations?.length ?? 0) >= 2;

/** その人の撮影店舗（選択肢が1つだけなら、それ） */
export function locationOf(c: Pick<Campaign, "locations">, a?: Pick<Assignment, "locationId">): CampaignLocation | undefined {
  const list = c.locations ?? [];
  if (list.length === 1) return list[0];
  return a?.locationId ? list.find((l) => l.id === a.locationId) : undefined;
}

/** 「大東エンタープライズ 花川店」（撮影店舗がなければお店の名前だけ） */
export function shopNameFor(r: Pick<Restaurant, "name"> | null | undefined, c: Pick<Campaign, "locations">, a?: Pick<Assignment, "locationId">): string {
  const loc = locationOf(c, a);
  const name = r?.name ?? "";
  return loc ? `${name}${name ? " " : ""}${loc.name}` : name;
}

/** 撮影店舗の住所（なければお店の住所） */
export function addressFor(r: Pick<Restaurant, "address"> | null | undefined, c: Pick<Campaign, "locations">, a?: Pick<Assignment, "locationId">): string | undefined {
  return locationOf(c, a)?.address || r?.address || undefined;
}
