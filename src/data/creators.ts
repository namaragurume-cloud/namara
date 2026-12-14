import type { Creator, Recommendation } from "@/lib/types";

/**
 * グルメ発信者。
 * - なまらグルメ：立ち上げ時のコンテンツパートナー（実在）。おすすめ店舗・動画は掲載許諾の確認後に登録する。
 * - デモ発信者：画面の操作確認用に作成した架空の発信者。デモ店舗のおすすめのみを担当する。
 */
export const creators: Creator[] = [
  {
    id: "namaragurume",
    slug: "namaragurume",
    name: { ja: "なまらグルメ", en: "Namara Gourmet", ko: "나마라 구루메", "zh-TW": "Namara Gourmet", "zh-CN": "Namara Gourmet" },
    avatar: "/images/creators/namaragurume.jpg",
    bio: {
      ja: "北海道のグルメを発信するメディア。札幌を中心に、地元の人が通う飲食店や生産者の現場を取材し、ショート動画で紹介しています。SAPPORO LOCAL EATS のコンテンツパートナーです。",
      en: "A media brand covering Hokkaido food. Based in Sapporo, it visits restaurants loved by locals and the producers behind them, sharing their stories through short videos. Content partner of SAPPORO LOCAL EATS.",
      ko: "홋카이도 미식을 전하는 미디어. 삿포로를 중심으로 현지인이 다니는 음식점과 생산자의 현장을 취재해 숏폼 영상으로 소개합니다. SAPPORO LOCAL EATS의 콘텐츠 파트너입니다.",
      "zh-TW": "介紹北海道美食的媒體。以札幌為中心，採訪當地人常去的餐廳與生產者現場，並以短影音介紹。SAPPORO LOCAL EATS 的內容合作夥伴。",
      "zh-CN": "介绍北海道美食的媒体。以札幌为中心，采访当地人常去的餐厅与生产者现场，并以短视频介绍。SAPPORO LOCAL EATS 的内容合作伙伴。",
    },
    sns: [{ type: "instagram", url: "https://www.instagram.com/namaragurume/", handle: "@namaragurume" }],
    specialties: ["jingisukan", "seafood", "ramen", "izakaya"],
    partner: true,
    isDemo: false,
    translationStatus: { en: "reviewed", ko: "unreviewed", "zh-TW": "unreviewed", "zh-CN": "unreviewed" },
  },
  {
    id: "demo-noodle-note",
    slug: "demo-noodle-note",
    name: { ja: "札幌めん日記（デモ）", en: "Sapporo Noodle Notes (Demo)", ko: "삿포로 면 일기(데모)", "zh-TW": "札幌麵日記（示範）", "zh-CN": "札幌面日记（演示）" },
    bio: {
      ja: "操作確認用の架空の発信者です。ラーメンとスープカレーを中心に紹介する想定のプロフィールです。",
      en: "A fictional creator for demonstration. This profile imagines someone who mainly covers ramen and soup curry.",
      ko: "조작 확인용 가상의 발신자입니다. 라멘과 수프 카레를 중심으로 소개하는 설정의 프로필입니다.",
      "zh-TW": "用於操作確認的虛構創作者，設定為以拉麵與湯咖哩為主的介紹者。",
      "zh-CN": "用于操作确认的虚构创作者，设定为以拉面与汤咖喱为主的介绍者。",
    },
    sns: [],
    specialties: ["ramen", "soupcurry"],
    partner: false,
    isDemo: true,
    translationStatus: { en: "reviewed", ko: "unreviewed", "zh-TW": "unreviewed", "zh-CN": "unreviewed" },
  },
  {
    id: "demo-family-trip",
    slug: "demo-family-trip",
    name: { ja: "北海道ファミリー旅（デモ）", en: "Hokkaido Family Trips (Demo)", ko: "홋카이도 패밀리 여행(데모)", "zh-TW": "北海道親子旅（示範）", "zh-CN": "北海道亲子游（演示）" },
    bio: {
      ja: "操作確認用の架空の発信者です。子ども連れ・大人数の家族旅行で使いやすいお店を紹介する想定のプロフィールです。",
      en: "A fictional creator for demonstration, imagined as someone introducing restaurants suited to large families traveling with children.",
      ko: "조작 확인용 가상의 발신자입니다. 아이 동반·대가족 여행에 이용하기 좋은 가게를 소개하는 설정입니다.",
      "zh-TW": "用於操作確認的虛構創作者，設定為介紹適合帶小孩、多人家庭旅遊的店家。",
      "zh-CN": "用于操作确认的虚构创作者，设定为介绍适合带孩子、多人家庭旅行的店家。",
    },
    sns: [],
    specialties: ["yakiniku", "jingisukan", "seafood"],
    partner: false,
    isDemo: true,
    translationStatus: { en: "reviewed", ko: "unreviewed", "zh-TW": "unreviewed", "zh-CN": "unreviewed" },
  },
];

/** おすすめ（デモ）。動画は掲載許諾の取得前のため、ポスター画像と「準備中」表示のみ */
export const recommendations: Recommendation[] = [
  {
    id: "rec1",
    creatorId: "demo-family-trip",
    restaurantId: "r01",
    comment: {
      ja: "20名の個室で3家族一緒に。子どもも鍋を囲んで楽しめました（デモ用コメント）。",
      en: "Three families together in a room for 20 — the kids loved gathering around the grill. (demo comment)",
      ko: "20명 개별실에서 세 가족이 함께. 아이들도 철판을 둘러싸고 즐거워했어요(데모용 코멘트).",
      "zh-TW": "三個家庭一起使用20人包廂，孩子們也圍著鍋玩得很開心（示範留言）。",
      "zh-CN": "三个家庭一起使用20人包间，孩子们也围着锅玩得很开心（演示留言）。",
    },
    video: { poster: { art: "jingisukan", tone: 2, alt: { ja: "ジンギスカン動画のサムネイル（イラスト）", en: "Jingisukan video thumbnail (illustration)" } }, permission: "pending", durationSec: 42 },
    sponsored: false,
    isDemo: true,
  },
  {
    id: "rec2",
    creatorId: "demo-noodle-note",
    restaurantId: "r15",
    comment: {
      ja: "テーブル席が多いので、8人でも並んで食べられるのがうれしい（デモ用コメント）。",
      en: "Plenty of tables, so all eight of us could sit together. (demo comment)",
      ko: "테이블석이 많아서 8명이어도 나란히 먹을 수 있어 좋았어요(데모용 코멘트).",
      "zh-TW": "桌席很多，8個人也能坐在一起吃（示範留言）。",
      "zh-CN": "桌席很多，8个人也能坐在一起吃（演示留言）。",
    },
    video: { poster: { art: "ramen", tone: 1, alt: { ja: "ラーメン動画のサムネイル（イラスト）", en: "Ramen video thumbnail (illustration)" } }, permission: "pending", durationSec: 35 },
    sponsored: false,
    isDemo: true,
  },
  {
    id: "rec3",
    creatorId: "demo-family-trip",
    restaurantId: "r06",
    comment: {
      ja: "祖父母と子ども、9人で個室を利用。子ども用の椅子があり助かりました（デモ用コメント）。",
      en: "Nine of us, grandparents to kids, in a private room. The children's chairs were a big help. (demo comment)",
      ko: "조부모와 아이까지 9명이 개별실 이용. 어린이 의자가 있어 도움이 됐어요(데모용 코멘트).",
      "zh-TW": "祖父母和孩子共9人使用包廂，有兒童椅很方便（示範留言）。",
      "zh-CN": "祖父母和孩子共9人使用包间，有儿童椅很方便（演示留言）。",
    },
    video: { poster: { art: "yakiniku", tone: 2, alt: { ja: "焼肉動画のサムネイル（イラスト）", en: "Yakiniku video thumbnail (illustration)" } }, permission: "pending", durationSec: 51 },
    sponsored: true,
    isDemo: true,
  },
  {
    id: "rec4",
    creatorId: "demo-noodle-note",
    restaurantId: "r05",
    comment: {
      ja: "ヴィーガンのスープを選べるので、食事制限のある友人とも一緒に行けます（デモ用コメント）。",
      en: "The vegan broth means friends with dietary restrictions can join too. (demo comment)",
      ko: "비건 수프를 고를 수 있어 식이 제한이 있는 친구와도 함께 갈 수 있어요(데모용 코멘트).",
      "zh-TW": "可選純素湯底，有飲食限制的朋友也能一起去（示範留言）。",
      "zh-CN": "可选纯素汤底，有饮食限制的朋友也能一起去（演示留言）。",
    },
    video: { poster: { art: "soupcurry", tone: 1, alt: { ja: "スープカレー動画のサムネイル（イラスト）", en: "Soup curry video thumbnail (illustration)" } }, permission: "pending", durationSec: 38 },
    sponsored: false,
    isDemo: true,
  },
  {
    id: "rec5",
    creatorId: "demo-family-trip",
    restaurantId: "r03",
    comment: {
      ja: "到着日の夜、14人で長テーブルに並んで海鮮丼。駅から近いのが一番の魅力（デモ用コメント）。",
      en: "Arrival night: 14 of us lined up at one long table for seafood bowls. Being near the station is the best part. (demo comment)",
      ko: "도착일 밤 14명이 긴 테이블에 나란히 해산물 덮밥. 역에서 가까운 게 최고의 매력(데모용 코멘트).",
      "zh-TW": "抵達當晚14人坐在長桌吃海鮮丼，離車站近是最大優點（示範留言）。",
      "zh-CN": "抵达当晚14人坐在长桌吃海鲜盖饭，离车站近是最大优点（演示留言）。",
    },
    video: { poster: { art: "seafood", tone: 3, alt: { ja: "海鮮丼動画のサムネイル（イラスト）", en: "Seafood bowl video thumbnail (illustration)" } }, permission: "pending", durationSec: 29 },
    sponsored: false,
    isDemo: true,
  },
];
