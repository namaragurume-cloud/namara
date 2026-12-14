import type { Review } from "@/lib/types";

/**
 * デモ用の口コミ（架空）。デモ店舗にのみ紐づけ、画面上でも「デモ口コミ」と表示する。
 * 本番の口コミは管理者が承認したもの（status: "approved"）のみ公開する。
 */
type Seed = [restaurantId: string, rating: Review["rating"], comment: string, lang: Review["lang"], date: string, party: number, nickname: string, status?: Review["status"]];

const seeds: Seed[] = [
  ["r01", 5, "Our tour group of 18 had the big room to ourselves. Picture menu made ordering easy.", "en", "2026-11-08", 18, "Mia (Sydney)"],
  ["r01", 4, "양고기가 부드럽고 냄새가 없었어요. 연기가 좀 있으니 겉옷은 비닐에.", "ko", "2026-10-22", 6, "수진"],
  ["r01", 5, "20人包廂很寬敞，店員會說簡單英文。", "zh-TW", "2026-10-03", 12, "阿哲"],
  ["r01", 4, "家族3組で利用。子ども用の取り皿があって助かりました。", "ja", "2026-09-15", 10, "もりもり"],
  ["r02", 5, "Quiet tatami room, perfect for our family of seven.", "en", "2026-11-12", 7, "Daniel"],
  ["r02", 4, "おまかせが丁寧。座敷は予約必須です。", "ja", "2026-10-30", 4, "円山在住"],
  ["r03", 4, "Booked a table for 16 right after landing. Everyone sat together.", "en", "2026-11-20", 16, "Chris & friends"],
  ["r03", 5, "海鲜盖饭份量很大，车站附近很方便。", "zh-CN", "2026-10-11", 9, "小林"],
  ["r03", 4, "역에서 가까워서 짐 들고 가기 편했어요.", "ko", "2026-09-29", 5, "민호"],
  ["r04", 5, "The best miso ramen of our trip. Expect a short queue.", "en", "2026-11-02", 2, "Leo"],
  ["r04", 4, "昔ながらの味。4人でテーブル席に座れました。", "ja", "2026-10-18", 4, "ラーメン部"],
  ["r05", 5, "Vegan broth was rich and flavorful. Staff explained options in English.", "en", "2026-11-14", 6, "Priya"],
  ["r05", 4, "蔬菜很多，辣度可以選。", "zh-TW", "2026-10-09", 3, "小薇"],
  ["r06", 5, "9명 가족이 개별실에서 편하게 먹었어요. 한국어 메뉴 있음.", "ko", "2026-11-17", 9, "지영 가족"],
  ["r06", 4, "無煙ロースターで服ににおいがつきにくい。", "ja", "2026-10-25", 5, "焼肉好き"],
  ["r06", 5, "Great for three generations. Kids' plates were a nice touch.", "en", "2026-09-30", 11, "The Tan family"],
  ["r07", 5, "Company trip of 42 — the hall fit everyone and the robata was amazing.", "en", "2026-11-06", 42, "Kevin"],
  ["r07", 4, "包场60人，菜量足够。", "zh-CN", "2026-10-14", 35, "王先生"],
  ["r08", 5, "Halal kaiseki arranged in advance. Very thoughtful.", "en", "2026-11-01", 8, "Aisha"],
  ["r09", 5, "締めパフェ、夜でも混んでいました。", "ja", "2026-11-19", 3, "パフェ巡り"],
  ["r09", 4, "Lovely late-night dessert after dinner in Susukino.", "en", "2026-10-27", 5, "Hannah"],
  ["r10", 4, "観光バスで直接行けて、80名でも待たずに案内されました。", "ja", "2026-10-05", 80, "添乗員T"],
  ["r10", 5, "旅行团100人一起吃，很热闹。", "zh-CN", "2026-09-21", 100, "导游李"],
  ["r12", 5, "Private room for 12 and three kinds of crab. Pricey but worth it.", "en", "2026-11-11", 12, "Grace"],
  ["r12", 5, "全包廂，很適合家庭聚餐。", "zh-TW", "2026-10-20", 8, "陳家"],
  ["r14", 4, "눈 오는 날 역에서 바로 갈 수 있어서 좋았어요.", "ko", "2026-11-25", 10, "하늘"],
  ["r15", 4, "Rare ramen shop where 8 of us could sit at one table.", "en", "2026-10-16", 8, "Tom"],
  ["r16", 5, "50人の社員旅行で貸切。地ビールが好評でした。", "ja", "2026-10-28", 50, "幹事K"],
  ["r17", 5, "Vegan course was creative and seasonal.", "en", "2026-11-09", 4, "Sofia"],
  ["r18", 4, "Halal course with separate grill — appreciated the care.", "en", "2026-11-03", 6, "Omar"],
  // 承認待ち・非公開の例（管理画面の口コミ管理で確認できる）
  ["r01", 2, "店員さんが忙しそうでした。", "ja", "2026-12-10", 4, "旅行者A", "pending"],
  ["r03", 1, "宣伝のURLを含む投稿（非公開の例）", "ja", "2026-12-08", 1, "spam", "hidden"],
];

export const reviews: Review[] = seeds.map(([restaurantId, rating, comment, lang, date, partySize, nickname, status], i) => ({
  id: `rv${i + 1}`,
  restaurantId,
  rating,
  comment,
  lang,
  date,
  partySize,
  nickname,
  status: status ?? "approved",
  isDemo: true,
}));
