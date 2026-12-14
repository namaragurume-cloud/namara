import type { Locale } from "@/i18n/locales";

/**
 * 多言語テキスト。日本語（原文）は必須、その他の言語は任意。
 * 翻訳がない言語は fallbackChain に従って原文などを表示する。
 */
export type LText = { ja: string } & Partial<Record<Exclude<Locale, "ja">, string>>;

/**
 * 翻訳の状態。
 * - reviewed: 人が確認済み
 * - unreviewed: 自動翻訳・未確認（管理画面で識別する）
 * 記載のない言語は「未登録」として扱う。
 */
export type TranslationStatus = Partial<Record<Exclude<Locale, "ja">, "reviewed" | "unreviewed">>;

/**
 * 確認済み・非対応・未確認を区別する三値。
 * unknown は画面上「要確認」と表示し、対応しているとは断定しない。
 */
export type Tri = "yes" | "no" | "unknown";

export type LatLng = { lat: number; lng: number };

/** 写真がまだない場合に使うイラスト素材の種類 */
export type ArtKind =
  | "jingisukan"
  | "sushi"
  | "seafood"
  | "ramen"
  | "soupcurry"
  | "yakiniku"
  | "izakaya"
  | "washoku"
  | "cafe"
  | "other"
  | "table";

/**
 * 画像。src がある場合は写真（利用許諾済みのもののみ）、ない場合はイラストを表示する。
 */
export type MediaImage = {
  src?: string;
  art: ArtKind;
  /** イラストの配色バリエーション（0〜3） */
  tone?: number;
  alt: LText;
  /** 写真の出典・許諾メモ（管理用） */
  credit?: string;
};

export type Region = {
  id: string;
  slug: string;
  name: LText;
  center: LatLng;
  zoom: number;
  /** false の地域は「準備中」として表示のみ */
  active: boolean;
};

export type Area = {
  id: string;
  slug: string;
  regionId: string;
  name: LText;
  tagline: LText;
  summary: LText;
  features: LText[];
  center: LatLng;
  zoom: number;
  cuisineHighlights: string[];
  image: MediaImage;
  translationStatus: TranslationStatus;
};

export type Cuisine = {
  id: string;
  slug: string;
  name: LText;
  description: LText;
  image: MediaImage;
  translationStatus: TranslationStatus;
};

export type ReservationType =
  | "official"
  | "tabelog"
  | "hotpepper"
  | "tablecheck"
  | "other"
  | "phone"
  | "inquiry";

export type ReservationLink = {
  id: string;
  type: ReservationType;
  /** 予約ページのURL。未確認のURLは登録しない */
  url?: string;
  phone?: string;
  /** その他の外部予約サービス名など */
  label?: string;
  /**
   * デモ店舗用の予約導線。実際の予約ページは存在しないため、
   * クリック時に「本番ではここへ遷移します」と案内し、サービスのトップページのみ案内する。
   */
  demo: boolean;
  /** 予約先の確認日 */
  checkedAt?: string;
};

export type MenuItem = {
  id: string;
  name: LText;
  description: LText;
  /** 税込価格（円）。未確認の場合は null */
  price: number | null;
  /** 価格の単位（1人あたり・1皿など） */
  priceUnit?: "person" | "dish";
  isGroupCourse: boolean;
  /** コースの最少人数 */
  minPeople?: number;
  allYouCanDrink: Tri;
  image: MediaImage;
  /** 価格・内容の確認日（YYYY-MM-DD） */
  checkedAt: string | null;
};

export type GroupSettings = {
  /** グループ最大受け入れ人数（店舗の対応可能人数。空席を保証するものではない） */
  maxGroup: number | null;
  /** 同じテーブルで食事できる最大人数 */
  maxSameTable: number | null;
  totalSeats: number | null;
  privateRoom: Tri;
  privateRoomCapacity: { min: number; max: number } | null;
  fullBuyout: Tri;
  buyoutCapacity: number | null;
  groupCourse: Tri;
};

export type TravelerSupport = {
  foreignMenu: Tri;
  /** 外国語メニューの言語 */
  menuLanguages: Locale[];
  /** スタッフの対応言語（日本語を除く） */
  staffLanguages: Locale[];
  photoMenu: Tri;
  creditCard: Tri;
  qrPayment: Tri;
  icCard: Tri;
  kidsFriendly: Tri;
  vegetarian: Tri;
  vegan: Tri;
  halal: Tri;
  allergyConsult: Tri;
};

export type Restaurant = {
  id: string;
  slug: string;
  regionId: string;
  /** 架空のデモ店舗。画面上に「デモ店舗」と必ず表示する */
  isDemo: boolean;
  published: boolean;
  name: LText;
  /** 読み方（ローマ字） */
  nameReading?: string;
  catchphrase: LText;
  description: LText;
  translationStatus: TranslationStatus;
  areaId: string;
  cuisineIds: string[];
  address: LText;
  location: LatLng;
  phone: string | null;
  nearestStation: LText;
  walkMinutes: number | null;
  access: LText;
  /** 1人あたりの予算（円、夜の目安） */
  budget: { min: number; max: number };
  group: GroupSettings;
  traveler: TravelerSupport;
  hours: LText;
  closed: LText;
  reservations: ReservationLink[];
  website: string | null;
  sns: { type: "instagram" | "x" | "facebook" | "tiktok" | "youtube"; url: string }[];
  images: MediaImage[];
  menus: MenuItem[];
  /** 情報確認日 */
  verifiedAt: string | null;
  /** 情報の出典 */
  source: string;
  createdAt: string;
  updatedAt: string;
};

export type Review = {
  id: string;
  restaurantId: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  /** 投稿言語 */
  lang: Locale;
  date: string;
  partySize: number;
  nickname: string;
  status: "pending" | "approved" | "rejected" | "hidden";
  isDemo: boolean;
};

export type SnsLink = { type: "instagram" | "x" | "tiktok" | "youtube" | "web"; url: string; handle?: string };

export type Creator = {
  id: string;
  slug: string;
  name: LText;
  /** 利用許諾のあるプロフィール画像。なければイニシャルを表示 */
  avatar?: string;
  bio: LText;
  sns: SnsLink[];
  specialties: string[];
  /** コンテンツパートナー（なまらグルメ）かどうか */
  partner: boolean;
  /** 架空のデモ発信者 */
  isDemo: boolean;
  translationStatus: TranslationStatus;
};

export type ShortVideo = {
  /** 掲載許諾を得た動画のURL（mp4 など）。許諾前は空 */
  src?: string;
  poster: MediaImage;
  /** 動画の掲載許諾状態 */
  permission: "granted" | "pending";
  durationSec?: number;
};

export type Recommendation = {
  id: string;
  creatorId: string;
  restaurantId: string;
  comment: LText;
  video: ShortVideo;
  /** 広告・PR案件。true の場合「PR」と表示する */
  sponsored: boolean;
  isDemo: boolean;
};

export type ArticleSection = {
  heading: LText;
  body: LText;
  restaurantIds?: string[];
};

export type Article = {
  id: string;
  slug: string;
  title: LText;
  lead: LText;
  image: MediaImage;
  sections: ArticleSection[];
  restaurantIds: string[];
  /** 特集から検索結果へ移動するときの条件 */
  searchQuery?: Record<string, string>;
  related: string[];
  publishedAt: string;
  isDemo: boolean;
  translationStatus: TranslationStatus;
};
