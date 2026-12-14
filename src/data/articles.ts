import type { Article } from "@/lib/types";

/**
 * グルメ特集（編集コンテンツ）。紹介している店舗はすべてデモ店舗のため、isDemo: true。
 */
export const articles: Article[] = [
  {
    id: "a1",
    slug: "first-time-in-sapporo",
    title: {
      ja: "初めての札幌旅行で食べたいグルメ",
      en: "What to Eat on Your First Trip to Sapporo",
      ko: "첫 삿포로 여행에서 먹어야 할 음식",
      "zh-TW": "第一次去札幌必吃的美食",
      "zh-CN": "第一次去札幌必吃的美食",
    },
    lead: {
      ja: "ジンギスカン、味噌ラーメン、スープカレー、海鮮。札幌で生まれた・育った味を、グループで楽しめるお店とあわせて紹介します。",
      en: "Jingisukan, miso ramen, soup curry and seafood — the flavors Sapporo is known for, paired with restaurants that welcome groups.",
      ko: "징기스칸, 미소 라멘, 수프 카레, 해산물. 삿포로에서 태어나고 자란 맛을 그룹으로 즐길 수 있는 가게와 함께 소개합니다.",
      "zh-TW": "成吉思汗、味噌拉麵、湯咖哩、海鮮。介紹札幌誕生與發展的美味，以及適合團體用餐的店家。",
      "zh-CN": "成吉思汗、味噌拉面、汤咖喱、海鲜。介绍札幌诞生与发展的美味，以及适合团体用餐的店家。",
    },
    image: { art: "jingisukan", tone: 1, alt: { ja: "札幌グルメのイラスト", en: "Illustration of Sapporo food" } },
    sections: [
      {
        heading: { ja: "ジンギスカン：鍋を囲む北海道の味", en: "Jingisukan: Hokkaido's Shared Grill", ko: "징기스칸: 철판을 둘러싼 홋카이도의 맛", "zh-TW": "成吉思汗：圍爐共享的北海道味", "zh-CN": "成吉思汗：围炉共享的北海道味" },
        body: {
          ja: "ドーム型の鍋で羊肉と野菜を焼くジンギスカンは、北海道の家庭や花見でも親しまれている料理です。1つの鍋を4〜6人で囲むスタイルなので、グループ旅行の夕食にぴったりです。",
          en: "Grilling lamb and vegetables on a dome-shaped pan, Jingisukan is a staple at Hokkaido homes and even cherry-blossom picnics. Since 4–6 people share one grill, it is perfect for group dinners.",
        },
        restaurantIds: ["r01", "r10"],
      },
      {
        heading: { ja: "味噌ラーメン：寒い街が育てた一杯", en: "Miso Ramen: A Bowl Shaped by the Cold", ko: "미소 라멘: 추운 도시가 키운 한 그릇", "zh-TW": "味噌拉麵：寒冷城市孕育的一碗", "zh-CN": "味噌拉面：寒冷城市孕育的一碗" },
        body: {
          ja: "札幌は味噌ラーメンの発祥地として知られています。カウンター席中心の店が多いため、グループの場合はテーブル席のある店を選ぶか、少人数に分かれて利用するのがおすすめです。",
          en: "Sapporo is known as the birthplace of miso ramen. Many shops are counter-only, so groups should pick a shop with tables or split into smaller parties.",
        },
        restaurantIds: ["r04", "r15"],
      },
      {
        heading: { ja: "スープカレーと海鮮", en: "Soup Curry and Seafood", ko: "수프 카레와 해산물", "zh-TW": "湯咖哩與海鮮", "zh-CN": "汤咖喱与海鲜" },
        body: {
          ja: "スパイスの効いたスープカレーは札幌発祥のご当地グルメ。北海道の海の幸は、駅周辺の海鮮食堂なら到着日の夕食にも気軽に楽しめます。",
          en: "Spiced soup curry is a Sapporo original. For Hokkaido seafood, diners near the station make an easy arrival-night dinner.",
        },
        restaurantIds: ["r05", "r03"],
      },
    ],
    restaurantIds: ["r01", "r04", "r05", "r03", "r10", "r15"],
    searchQuery: {},
    related: ["groups-of-10-plus", "only-in-hokkaido"],
    publishedAt: "2026-12-01",
    isDemo: true,
    translationStatus: { en: "reviewed", ko: "unreviewed", "zh-TW": "unreviewed", "zh-CN": "unreviewed" },
  },
  {
    id: "a2",
    slug: "groups-of-10-plus",
    title: {
      ja: "10人以上で楽しめる飲食店",
      en: "Restaurants for Groups of 10 or More",
      ko: "10명 이상이 즐길 수 있는 음식점",
      "zh-TW": "10人以上也能盡興的餐廳",
      "zh-CN": "10人以上也能尽兴的餐厅",
    },
    lead: {
      ja: "大広間、貸切、長テーブル。10人以上のグループが「全員一緒に」食事できる店の選び方と、条件に合う店を紹介します。",
      en: "Banquet halls, buyouts, long tables: how to find places where a group of 10+ can actually eat together, plus restaurants that fit.",
      ko: "넓은 방, 대관, 긴 테이블. 10명 이상 그룹이 '모두 함께' 식사할 수 있는 가게를 고르는 방법과 조건에 맞는 가게를 소개합니다.",
      "zh-TW": "大廳、包場、長桌。介紹10人以上團體能「全員一起」用餐的選店方法與符合條件的店家。",
      "zh-CN": "大厅、包场、长桌。介绍10人以上团体能“全员一起”用餐的选店方法与符合条件的店家。",
    },
    image: { art: "table", tone: 0, alt: { ja: "大人数の食卓のイラスト", en: "Illustration of a large shared table" } },
    sections: [
      {
        heading: { ja: "「最大人数」と「同じテーブルの人数」は違う", en: "Max Group Size vs. Same-Table Size", ko: "'최대 인원'과 '같은 테이블 인원'은 다르다", "zh-TW": "「最多人數」與「同桌人數」不同", "zh-CN": "“最多人数”与“同桌人数”不同" },
        body: {
          ja: "40名まで受け入れ可能な店でも、1つのテーブルに座れるのは8名まで、ということがよくあります。全員で同じ卓を囲みたい場合は「同一テーブルの最大人数」を確認しましょう。SAPPORO LOCAL EATS では両方を表示しています。",
          en: "A restaurant that hosts 40 may still seat only 8 per table. If everyone wants to sit together, check the 'max at one table' figure — SAPPORO LOCAL EATS shows both.",
          ko: "40명까지 수용 가능한 가게라도 한 테이블에 앉을 수 있는 인원은 8명까지인 경우가 많습니다. 모두 같은 테이블에 앉고 싶다면 '같은 테이블 최대 인원'을 확인하세요.",
          "zh-TW": "即使可接待40人的店，一張桌子往往也只能坐8人。若希望全員同桌，請確認「同桌最多人數」。本站兩者皆有標示。",
          "zh-CN": "即使可接待40人的店，一张桌子往往也只能坐8人。若希望全员同桌，请确认“同桌最多人数”。本站两者皆有标示。",
        },
        restaurantIds: ["r03", "r08", "r14"],
      },
      {
        heading: { ja: "20名以上なら貸切・大広間", en: "20+ People: Buyouts and Banquet Halls", ko: "20명 이상이라면 대관·넓은 방", "zh-TW": "20人以上就選包場或大廳", "zh-CN": "20人以上就选包场或大厅" },
        body: {
          ja: "社員旅行や団体ツアーなど20名を超える場合は、貸切や大広間に対応する店が安心です。飲み放題付きの団体コースがある店なら、会計もまとめやすくなります。",
          en: "For company trips or tours of 20+, buyout-friendly venues or banquet halls are the safe choice. Group courses with all-you-can-drink also simplify the bill.",
        },
        restaurantIds: ["r07", "r16", "r10"],
      },
    ],
    restaurantIds: ["r03", "r08", "r14", "r07", "r16", "r10", "r12"],
    searchQuery: { party: "10" },
    related: ["family-trip", "first-time-in-sapporo"],
    publishedAt: "2026-12-02",
    isDemo: true,
    translationStatus: { en: "reviewed", ko: "unreviewed", "zh-TW": "unreviewed", "zh-CN": "unreviewed" },
  },
  {
    id: "a3",
    slug: "family-trip",
    title: {
      ja: "家族旅行におすすめの飲食店",
      en: "Family-Friendly Restaurants",
      ko: "가족 여행에 추천하는 음식점",
      "zh-TW": "推薦給家庭旅遊的餐廳",
      "zh-CN": "推荐给家庭旅行的餐厅",
    },
    lead: {
      ja: "子ども用の椅子、個室、取り分けしやすい料理。三世代の家族旅行でも安心して利用できる店を集めました。",
      en: "Kids' chairs, private rooms and easy-to-share dishes — places where three generations can relax together.",
      ko: "어린이 의자, 개별실, 나눠 먹기 쉬운 요리. 3대 가족 여행에서도 안심하고 이용할 수 있는 가게를 모았습니다.",
      "zh-TW": "兒童椅、包廂、方便分食的料理。精選三代同堂也能安心用餐的店家。",
      "zh-CN": "儿童椅、包间、方便分食的料理。精选三代同堂也能安心用餐的店家。",
    },
    image: { art: "yakiniku", tone: 1, alt: { ja: "家族で囲む焼肉のイラスト", en: "Illustration of a family yakiniku dinner" } },
    sections: [
      {
        heading: { ja: "個室があると安心", en: "Private Rooms Bring Peace of Mind", ko: "개별실이 있으면 안심", "zh-TW": "有包廂更安心", "zh-CN": "有包间更安心" },
        body: {
          ja: "小さな子どもがいる場合は、個室や座敷のある店が過ごしやすいです。子ども向けメニューや椅子の有無は店舗によって異なるため、予約時に確認しましょう。",
          en: "With small children, restaurants with private or tatami rooms are easier. Kids' menus and chairs vary, so confirm when booking.",
        },
        restaurantIds: ["r06", "r02", "r12"],
      },
    ],
    restaurantIds: ["r06", "r02", "r12", "r11", "r03"],
    searchQuery: { kids: "1" },
    related: ["groups-of-10-plus", "seasonal"],
    publishedAt: "2026-12-03",
    isDemo: true,
    translationStatus: { en: "reviewed", ko: "unreviewed", "zh-TW": "unreviewed", "zh-CN": "unreviewed" },
  },
  {
    id: "a4",
    slug: "only-in-hokkaido",
    title: {
      ja: "北海道ならではの食体験",
      en: "Food Experiences Only in Hokkaido",
      ko: "홋카이도에서만 할 수 있는 음식 체험",
      "zh-TW": "只有北海道才有的美食體驗",
      "zh-CN": "只有北海道才有的美食体验",
    },
    lead: {
      ja: "炉ばた焼き、3種のカニ、夜の締めパフェ。札幌の食文化を体験として楽しめる店を紹介します。",
      en: "Robatayaki, three kinds of crab and the late-night parfait: Sapporo food culture as an experience.",
      ko: "로바타야키, 3종의 게, 밤의 마무리 파르페. 삿포로의 음식 문화를 체험으로 즐길 수 있는 가게를 소개합니다.",
      "zh-TW": "爐端燒、三種螃蟹、夜晚的收尾聖代。介紹能體驗札幌飲食文化的店家。",
      "zh-CN": "炉端烧、三种螃蟹、夜晚的收尾圣代。介绍能体验札幌饮食文化的店家。",
    },
    image: { art: "seafood", tone: 2, alt: { ja: "カニ料理のイラスト", en: "Illustration of crab dishes" } },
    sections: [
      {
        heading: { ja: "夜の締めはパフェで", en: "End the Night with a Parfait", ko: "밤의 마무리는 파르페로", "zh-TW": "夜晚以聖代收尾", "zh-CN": "夜晚以圣代收尾" },
        body: {
          ja: "札幌では、飲んだあとにラーメンではなくパフェで締める「締めパフェ」が定着しています。夜遅くまで営業するパフェ専門店が、すすきの周辺に集まっています。",
          en: "In Sapporo, finishing a night out with a parfait instead of ramen — the 'shime parfait' — has become a custom. Late-opening parfait bars cluster around Susukino.",
        },
        restaurantIds: ["r09"],
      },
      {
        heading: { ja: "炉ばたとカニ", en: "Robata and Crab", ko: "로바타와 게", "zh-TW": "爐端燒與螃蟹", "zh-CN": "炉端烧与螃蟹" },
        body: {
          ja: "炭火で魚介や野菜を焼く炉ばた焼きと、タラバ・ズワイ・毛ガニの食べ比べは、北海道らしさを感じられる体験です。",
          en: "Charcoal-grilled robatayaki and tasting king, snow and hairy crab side by side are quintessential Hokkaido experiences.",
        },
        restaurantIds: ["r07", "r12"],
      },
    ],
    restaurantIds: ["r09", "r07", "r12", "r16"],
    related: ["first-time-in-sapporo", "seasonal"],
    publishedAt: "2026-12-04",
    isDemo: true,
    translationStatus: { en: "reviewed", ko: "unreviewed", "zh-TW": "unreviewed", "zh-CN": "unreviewed" },
  },
  {
    id: "a5",
    slug: "seasonal",
    title: {
      ja: "季節のおすすめグルメ（冬）",
      en: "Seasonal Picks: Winter",
      ko: "계절 추천 미식(겨울)",
      "zh-TW": "季節推薦美食（冬季）",
      "zh-CN": "季节推荐美食（冬季）",
    },
    lead: {
      ja: "雪の札幌では、温かい鍋や地下で移動できる店が人気。冬の旅行で使いやすい店を集めました。",
      en: "In snowy Sapporo, warm hot-pots and restaurants reachable underground are favorites. Here are picks for a winter trip.",
      ko: "눈 내리는 삿포로에서는 따뜻한 전골과 지하로 이동할 수 있는 가게가 인기. 겨울 여행에 이용하기 좋은 가게를 모았습니다.",
      "zh-TW": "下雪的札幌，熱騰騰的鍋物與可經地下抵達的店最受歡迎。精選冬季旅遊好用的店家。",
      "zh-CN": "下雪的札幌，热腾腾的锅物与可经地下抵达的店最受欢迎。精选冬季旅行好用的店家。",
    },
    image: { art: "washoku", tone: 3, alt: { ja: "冬の鍋料理のイラスト", en: "Illustration of a winter hot-pot" } },
    sections: [
      {
        heading: { ja: "雪の日は地下で移動", en: "Go Underground on Snowy Days", ko: "눈 오는 날은 지하로 이동", "zh-TW": "下雪天走地下通道", "zh-CN": "下雪天走地下通道" },
        body: {
          ja: "札幌駅から大通・すすきのまでは地下歩行空間でつながっています。地下直結の店なら、大人数でも天候を気にせず移動できます。",
          en: "Underground walkways connect Sapporo Station to Odori and Susukino. Restaurants with underground access let large groups move without worrying about the weather.",
        },
        restaurantIds: ["r14", "r03"],
      },
      {
        heading: { ja: "温まる鍋としゃぶしゃぶ", en: "Warming Hot-Pots and Shabu-Shabu", ko: "몸을 녹이는 전골과 샤부샤부", "zh-TW": "暖身的鍋物與涮涮鍋", "zh-CN": "暖身的锅物与涮涮锅" },
        body: {
          ja: "カニのしゃぶしゃぶや会席の鍋物は、冬の北海道を代表する味です。",
          en: "Crab shabu-shabu and kaiseki hot-pots are classic tastes of a Hokkaido winter.",
        },
        restaurantIds: ["r12", "r08"],
      },
    ],
    restaurantIds: ["r14", "r03", "r12", "r08"],
    related: ["only-in-hokkaido", "family-trip"],
    publishedAt: "2026-12-05",
    isDemo: true,
    translationStatus: { en: "reviewed", ko: "unreviewed", "zh-TW": "unreviewed", "zh-CN": "unreviewed" },
  },
];
