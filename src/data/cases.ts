import { contentPreview } from "./site";

/**
 * PR実績（事例）の一覧。企業名は匿名で掲載します。
 *
 * 【公開条件】以下がすべて確認できた事例のみ published: true にしてください。
 *   - 実績値と集計期間
 *   - クライアントからの公開許可（匿名掲載を含む）
 *   - PRとの関係（他の施策の有無）
 *   - 掲載する画像・動画の使用許可
 * 公開文章では、成果をPRだけの効果と断定する表現を使わないでください。
 */

export type CaseMetric = {
  label: string;
  /** 前後比較の場合（例: 200万円 → 600万円） */
  before?: string;
  after?: string;
  /** 単独の数値の場合（例: 50万回） */
  value?: string;
  /** 測定単位・比較期間（グラフや数値の注記に表示） */
  period?: string;
  /** 強調表示する倍率など（任意） */
  highlight?: string;
};

export type CaseStudy = {
  slug: string;
  no: string;
  title: string;
  industry: string;
  summary: string;
  image?: string;
  metric: CaseMetric;
  /** 以下は空欄の項目は詳細ページに表示しません */
  /** PR対象の商品・サービス（空欄なら industry を表示） */
  product?: string;
  /** 投稿のサムネイル画像（掲載許可済みのもの。public/images/works/ に配置） */
  thumbnail?: string;
  challenge?: string;
  actions?: string[];
  media?: string;
  result?: string;
  insight?: string;
  /** 投稿した発信者（creators.ts の id）。カードと詳細ページに表示 */
  creatorId?: string;
  /** 複数の発信者を起用した場合（creators.ts の id） */
  creatorIds?: string[];
  /** 起用した発信者の表記（例: なまらグルメ／けんじグルメ／マイクロ15名） */
  creatorsLabel?: string;
  /** 実施期間 */
  term?: string;
  /** PR費用（税別などの表記を含める） */
  cost?: string;
  /** 投稿内容 */
  postContent?: string;
  /** 主要な数値（カードの下・詳細ページに並べて表示） */
  stats?: { label: string; value: string }[];
  /** 食べログアクセス数などのグラフ画像（public/images/works/） */
  chart?: { src: string; width: number; height: number; title: string; caption?: string };
  /** 投稿日（グラフの注記） */
  timeline?: { date: string; label: string }[];
  /** 掲載する Instagram 投稿・リールの URL（公開投稿のみ） */
  instagram?: string[];
  published: boolean;
  /** 公開前に確認が必要な事項（サイトには表示されません） */
  todo: string[];
};

export const cases: CaseStudy[] = [
  {
    slug: "tonkatsu-odori",
    no: "01",
    title: "とんかつ専門店（大通）の新店舗OPEN",
    industry: "飲食店（とんかつ）",
    product: "OPENメニュー",
    summary:
      "札幌・大通エリアのとんかつ専門店の新店舗OPENにあわせて、マイクロインフルエンサーとグルメインフルエンサーの投稿で認知拡大を図りました。",
    term: "2026年10月23日〜11月26日",
    challenge: "新店舗OPENの認知拡大",
    creatorIds: ["namaragurume", "kenji-gourmet", "kitagohan"],
    creatorsLabel: "なまらグルメ／けんじグルメ／きたごはん／マイクロ15名",
    cost: "32万円（税別）",
    metric: {
      label: "大通エリアの食べログアクセス数",
      value: "2位",
      period: "2026年10月23日〜11月26日",
    },
    stats: [
      { label: "OPEN1カ月間のフォロワー増加数", value: "+1000人" },
      { label: "投稿を見た人の数", value: "40万人以上" },
      { label: "予測に対しての売上", value: "予測比110%" },
    ],
    chart: {
      src: "/images/works/tonkatsu-chart.jpg",
      width: 2302,
      height: 412,
      title: "食べログアクセス数と投稿日",
      caption: "投稿のたびにアクセスが伸び、大通エリアのアクセス数 2位",
    },
    timeline: [
      { date: "10/22〜25", label: "マイクロ20名" },
      { date: "11/2", label: "きたごはん" },
      { date: "11/17", label: "けんじグルメ" },
      { date: "11/26", label: "なまらグルメ" },
    ],
    result: "投稿のたびに食べログのアクセスが伸び、大通エリアの食べログアクセス数で2位となりました。",
    published: true,
    todo: ["マイクロの人数（資料内で15名と20名の表記あり）", "実施開始日（10/22と10/23の表記あり）"],
  },
  {
    slug: "ramen-susukino",
    no: "02",
    title: "ラーメン店（すすきの）の期間限定商品",
    industry: "飲食店（ラーメン）",
    product: "期間限定商品",
    summary:
      "札幌・すすきののラーメン店の期間限定商品を、グルメインフルエンサーとマイクロインフルエンサーの投稿で告知しました。",
    term: "2026年11月1日〜29日",
    challenge: "期間限定商品の告知",
    creatorIds: ["namaragurume", "kenji-gourmet"],
    creatorsLabel: "なまらグルメ／けんじグルメ／マイクロ10名",
    cost: "22万円（税別）",
    metric: {
      label: "1ヶ月累計販売杯数",
      value: "600杯",
      period: "2026年11月1日〜29日",
    },
    stats: [
      { label: "1カ月間のフォロワー増加数", value: "+548人" },
      { label: "投稿を見た人の数", value: "65万人" },
      { label: "昨年に対しての売上", value: "昨年対比110%UP" },
    ],
    chart: {
      src: "/images/works/ramen-chart.jpg",
      width: 1760,
      height: 412,
      title: "食べログアクセス数と投稿日",
    },
    timeline: [
      { date: "11/1", label: "けんじグルメ" },
      { date: "11/7", label: "なまらグルメ" },
      { date: "11/17〜29", label: "マイクロ10名" },
    ],
    result: "期間限定商品の1ヶ月累計販売杯数は600杯となりました。",
    published: true,
    todo: ["グラフの「一言コメント」の内容"],
  },
  {
    slug: "butter-cafe",
    thumbnail: "/images/works/butter-cafe.jpg",
    no: "11",
    title: "バター専門カフェのPRリール",
    industry: "カフェ（バター専門店）",
    summary:
      "札幌のバター専門カフェのPR。北海道のグルメ情報を発信する「なまらグルメ【北海道グルメ】」が、店内で作る作りたてのバターの魅力をInstagramリールで届けました。",
    metric: {
      label: "Instagramリール再生回数",
      value: "50万回",
      period: "Instagramリールの再生回数（集計時点）",
    },
    media: "Instagram リール（発信者：なまらグルメ【北海道グルメ】）",
    result: "Instagramリールの再生回数は50万回となりました。",
    creatorId: "namaragurume",
    instagram: ["https://www.instagram.com/reel/DbM5zHupwUR/"],
    published: false,
    todo: ["2026年12月、資料の事例2件に差し替えのため非掲載"],
  },
  {
    slug: "jingisukan",
    thumbnail: "/images/works/jingisukan.jpg",
    no: "12",
    title: "ジンギスカン店のPRリール",
    industry: "飲食店（ジンギスカン）",
    summary:
      "北海道のソウルフード、ジンギスカンのお店のPR。札幌のグルメ情報を発信する「きたごはん🍽️ 札幌グルメ スポット」が、Instagramリールでお店の魅力を届けました。",
    metric: {
      label: "Instagramリール再生回数",
      value: "40万回",
      period: "Instagramリールの再生回数（集計時点）",
    },
    media: "Instagram リール（発信者：きたごはん🍽️ 札幌グルメ スポット）",
    result: "Instagramリールの再生回数は40万回となりました。",
    creatorId: "kitagohan",
    instagram: ["https://www.instagram.com/reel/DdyNn5Uv0xq/"],
    published: false,
    todo: ["店名を記載するか"],
  },
  {
    slug: "wagashi",
    thumbnail: "/images/works/wagashi.jpg",
    no: "13",
    title: "和菓子店のPRリール",
    industry: "和菓子店",
    summary:
      "和菓子店のPR。北海道のグルメ情報を発信する「けんじ グルメマン」が、Instagramリールで和菓子の魅力を届けました。",
    metric: {
      label: "Instagramリール再生回数",
      value: "120万回",
      period: "Instagramリールの再生回数（集計時点）",
    },
    media: "Instagram リール（発信者：けんじ グルメマン）",
    result: "Instagramリールの再生回数は120万回となりました。",
    creatorId: "kenji-gourmet",
    instagram: ["https://www.instagram.com/reel/DagYVwwTGyI/"],
    published: false,
    todo: ["店名を記載するか"],
  },
  {
    slug: "restaurant-sales",
    no: "04",
    title: "飲食店の売上拡大",
    industry: "飲食店（業態未確認）",
    summary: "インフルエンサーPRを含む施策の実施期間に、売上が拡大した事例。",
    metric: {
      label: "売上",
      before: "200万円",
      after: "600万円",
      period: "【要確認】対象期間・比較方法",
      highlight: "3倍",
    },
    challenge: "【要確認】PR実施前の課題",
    actions: ["【要確認】実施した施策"],
    media: "【要確認】投稿媒体・起用した発信者の人数や規模",
    result:
      "PR実施期間を含む期間において、売上が200万円から600万円に推移しました。【要確認】期間と、PR以外の施策の有無",
    insight: "【要確認】実施後の考察",
    published: false,
    todo: ["対象期間", "業態", "施策内容", "PR以外の施策の有無", "匿名掲載の許可", "画像の掲載許可"],
  },
  {
    slug: "new-store-awareness",
    no: "05",
    title: "新店舗OPEN時の認知拡大",
    industry: "飲食店（新店舗）",
    summary: "新店舗のOPENにあわせてPRを実施した事例。",
    metric: {
      label: "Instagramフォロワー数",
      before: "0人",
      after: "2,000人",
      period: "【要確認】達成までの期間",
    },
    challenge: "新店舗OPEN時の認知獲得。【要確認】詳細",
    actions: ["新店舗OPEN時のインフルエンサーPR", "【要確認】その他の施策"],
    media: "【要確認】投稿媒体・起用した発信者の人数や規模",
    result: "店舗のInstagramアカウントのフォロワー数が0人から2,000人になりました。【要確認】期間",
    insight: "【要確認】実施後の考察",
    published: false,
    todo: ["達成までの期間", "その他の施策の有無", "匿名掲載の許可", "画像の掲載許可"],
  },
  {
    slug: "tabelog-access",
    no: "06",
    title: "食べログアクセスの増加",
    industry: "飲食店",
    summary: "PR実施後に食べログの店舗ページへのアクセスが増加した事例。",
    metric: {
      label: "食べログアクセス数",
      before: "PR実施前月",
      after: "【要確認】",
      period: "【要確認】「前月比200%」か「200%増」か定義を確認するまで数値化しない",
    },
    challenge: "【要確認】PR実施前の課題",
    actions: ["【要確認】実施した施策"],
    media: "【要確認】投稿媒体・起用した発信者の人数や規模",
    result: "【要確認】申告値は「PR実施前月と比較して200%UP」。定義の確認後に記載",
    insight: "【要確認】実施後の考察",
    published: false,
    todo: ["200%の定義（前月比200%／200%増）", "比較期間", "施策内容", "匿名掲載の許可"],
  },
];

export function getVisibleCases(): CaseStudy[] {
  return cases.filter((c) => c.published || contentPreview);
}

export function getCase(slug: string): CaseStudy | undefined {
  return getVisibleCases().find((c) => c.slug === slug);
}
