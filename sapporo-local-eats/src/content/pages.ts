/**
 * サービス紹介・事業者向けページ・FAQ の文章。
 * 札幌市との提携・公認・後援は決定していないため、それらを示唆する表現は使わない。
 * 実証前の経済効果や送客実績は断定しない。
 */
import type { LText } from "@/lib/types";

const L = (ja: string, en: string, ko?: string, tw?: string, cn?: string): LText => ({
  ja,
  en,
  ...(ko ? { ko } : {}),
  ...(tw ? { "zh-TW": tw } : {}),
  ...(cn ? { "zh-CN": cn } : {}),
});

export type Block = { id: string; title: LText; body: LText; points?: LText[] };

export const about = {
  title: L("SAPPORO LOCAL EATS とは", "What is SAPPORO LOCAL EATS?", "SAPPORO LOCAL EATS란", "什麼是 SAPPORO LOCAL EATS", "什么是 SAPPORO LOCAL EATS"),
  lead: L(
    "札幌の地元の人が愛する飲食店と、海外からの旅行者をつなぐ、地域特化型のグルメ検索・予約支援サービスです。特に5〜20人程度のグループ旅行者が、人数に合ったお店を簡単に探せることを目指しています。",
    "A local restaurant search and booking-support service connecting travelers from overseas with the restaurants Sapporo locals love — designed especially so groups of around 5 to 20 can easily find places that fit their party.",
    "삿포로 현지인이 사랑하는 음식점과 해외 여행자를 연결하는 지역 특화형 맛집 검색·예약 지원 서비스입니다. 특히 5~20명 정도의 그룹 여행자가 인원에 맞는 가게를 쉽게 찾을 수 있도록 하는 것을 목표로 합니다.",
    "連結札幌在地人喜愛的餐廳與海外旅客的地區型美食搜尋・預約支援服務。目標是讓5～20人左右的團體旅客，能輕鬆找到適合人數的店家。",
    "连接札幌当地人喜爱的餐厅与海外游客的地区型美食搜索・预约支持服务。目标是让5～20人左右的团体游客，能轻松找到适合人数的店家。",
  ),
  sections: [
    {
      id: "challenges",
      title: L("海外旅行者が抱える、飲食店探しの課題", "The challenges travelers face", "해외 여행자가 겪는 음식점 찾기의 과제", "海外旅客找餐廳的困擾", "海外游客找餐厅的困扰"),
      body: L(
        "旅行者からは、次のような声がよく聞かれます。既存のグルメサイトは日本語中心で、グループの人数や席の配置まで分かる情報は多くありません。",
        "We often hear the following from travelers. Most existing restaurant sites are Japanese-first, and few show capacity or seating for groups.",
        "여행자에게서 다음과 같은 목소리를 자주 듣습니다. 기존 맛집 사이트는 일본어 중심이며, 그룹 인원이나 좌석 배치까지 알 수 있는 정보는 많지 않습니다.",
        "經常聽到旅客這樣的心聲。現有美食網站多以日文為主，能了解團體人數與座位安排的資訊不多。",
        "经常听到游客这样的心声。现有美食网站多以日文为主，能了解团体人数与座位安排的信息不多。",
      ),
      points: [
        L("地元で人気のお店が見つけにくい", "Hard to find places locals love", "현지 인기 가게를 찾기 어렵다", "很難找到在地人氣店", "很难找到当地人气店"),
        L("大人数で入れるお店が探しにくい", "Hard to find places that fit a large group", "대인원이 들어갈 수 있는 가게를 찾기 어렵다", "很難找到能容納多人的店", "很难找到能容纳多人的店"),
        L("外国語メニューや言語対応が分からない", "Unclear whether menus or staff support their language", "외국어 메뉴나 언어 대응을 알 수 없다", "不清楚是否有外語菜單或語言支援", "不清楚是否有外语菜单或语言支持"),
        L("個室や、同じテーブルに座れる人数が分からない", "Unclear about private rooms or how many fit at one table", "개별실이나 같은 테이블 인원을 알 수 없다", "不清楚包廂或同桌可坐人數", "不清楚包间或同桌可坐人数"),
        L("予約方法が分かりにくい", "Unclear how to book", "예약 방법이 어렵다", "預約方式不清楚", "预约方式不清楚"),
        L("一部の有名店に旅行者が集中する", "Travelers concentrate at a few famous spots", "일부 유명 가게에 여행자가 집중된다", "旅客集中在少數知名店家", "游客集中在少数知名店家"),
      ],
    },
    {
      id: "group",
      title: L("グループ旅行者に特化した検索", "Search built for groups", "그룹 여행자에 특화된 검색", "專為團體旅客設計的搜尋", "专为团体游客设计的搜索"),
      body: L(
        "人数を最初に選ぶ検索を中心に設計しています。店舗ごとに「グループ最大受け入れ人数」「同じテーブルの最大人数」「個室の対応人数」「貸切可否」を分けて掲載し、未確認の情報は「要確認」と明示します。受け入れ人数は店舗の対応可能人数であり、空席を保証するものではないことも画面上で案内しています。",
        "Search starts from party size. For each restaurant we list maximum group size, maximum at one table, private-room capacity and buyout availability separately, and clearly mark unconfirmed details as \"To be confirmed\". We also explain on screen that capacity does not guarantee availability.",
        "인원을 먼저 선택하는 검색을 중심으로 설계했습니다. 가게마다 그룹 최대 수용 인원, 같은 테이블 최대 인원, 개별실 수용 인원, 대관 가능 여부를 나눠 게재하고, 미확인 정보는 '확인 필요'로 명시합니다.",
        "以先選人數的搜尋為核心設計。每間店分別刊登團體最多接待人數、同桌最多人數、包廂容納人數、可否包場，未確認資訊則標示「需確認」。",
        "以先选人数的搜索为核心设计。每家店分别刊登团体最多接待人数、同桌最多人数、包间容纳人数、可否包场，未确认信息则标示“需确认”。",
      ),
    },
    {
      id: "restaurants",
      title: L("地元飲食店への送客", "Bringing guests to local restaurants", "현지 음식점으로의 송객", "為在地餐廳帶來客人", "为当地餐厅带来客人"),
      body: L(
        "検索結果は条件一致度で並べ、広告費による順位付けは行いません。有名店だけでなく、条件に合う地元のお店が旅行者の選択肢に入ることを目指します。外部予約サービスや公式サイトへのリンクのクリック数を計測できる設計とし、クリック数と実際の来店数は区別して扱います。",
        "Results are ranked by how well they match, never by advertising. The aim is to put local restaurants that fit — not only famous ones — on travelers' shortlists. Clicks to booking services and official sites can be measured, and are treated separately from actual visits.",
        "검색 결과는 조건 일치도로 정렬하며, 광고비에 따른 순위 조정은 하지 않습니다. 유명 가게뿐 아니라 조건에 맞는 현지 가게가 여행자의 선택지에 들어가는 것을 목표로 합니다.",
        "搜尋結果依條件符合度排序，不以廣告費調整排名。目標是讓符合條件的在地店家，而不只是知名店，進入旅客的選項。",
        "搜索结果按条件匹配度排序，不以广告费调整排名。目标是让符合条件的当地店家，而不只是知名店，进入游客的选项。",
      ),
    },
    {
      id: "language",
      title: L("5言語での情報発信", "Information in five languages", "5개 언어로 정보 발신", "以5種語言發布資訊", "以5种语言发布信息"),
      body: L(
        "日本語・英語・韓国語・繁体字・簡体字に対応しています。翻訳が未登録の項目は原文を表示し、未確認の翻訳は管理画面で識別できるようにしています。",
        "Japanese, English, Korean, Traditional and Simplified Chinese. Untranslated items fall back to the original text, and unreviewed translations are flagged in the admin panel.",
        "일본어·영어·한국어·번체·간체를 지원합니다. 번역이 없는 항목은 원문을 표시하고, 미확인 번역은 관리 화면에서 식별할 수 있습니다.",
        "支援日文、英文、韓文、繁體中文、簡體中文。未翻譯的項目顯示原文，未確認的翻譯可在管理畫面識別。",
        "支持日文、英文、韩文、繁体中文、简体中文。未翻译的项目显示原文，未确认的翻译可在管理页面识别。",
      ),
    },
    {
      id: "creators",
      title: L("地域のグルメ発信者との連携", "Working with local food creators", "지역 미식 크리에이터와의 협력", "與在地美食創作者合作", "与当地美食创作者合作"),
      body: L(
        "札幌で食の情報を発信している「なまらグルメ」をコンテンツパートナーとし、地元目線での紹介やショート動画を掲載していきます。動画は掲載許諾を得たもののみを使用し、広告・PR案件はその旨を表示します。",
        "With Namara Gourmet, a Sapporo food media brand, as content partner, we will publish local recommendations and short videos — only with permission, and with sponsored content clearly labeled.",
        "삿포로에서 음식 정보를 발신하는 '나마라 구루메'를 콘텐츠 파트너로 하여 현지인 시선의 소개와 숏폼 영상을 게재해 나갑니다. 영상은 게재 허락을 받은 것만 사용합니다.",
        "以在札幌分享美食資訊的「Namara Gourmet」為內容合作夥伴，刊登在地觀點的介紹與短影音。影片僅使用已取得刊登許可者。",
        "以在札幌分享美食信息的“Namara Gourmet”为内容合作伙伴，刊登当地视角的介绍与短视频。视频仅使用已取得刊登许可者。",
      ),
    },
    {
      id: "impact",
      title: L("札幌市内の観光消費拡大への期待", "Potential for local tourism spending", "삿포로 시내 관광 소비 확대에 대한 기대", "對擴大札幌觀光消費的期待", "对扩大札幌旅游消费的期待"),
      body: L(
        "旅行者が中心部の一部の店舗だけでなく、各エリアの地元のお店を選べるようになることで、飲食を通じた観光消費が地域に広がることを期待しています。効果は今後の実証を通じて検証します（現時点で実績や経済効果を示すものではありません）。",
        "If travelers can choose local restaurants across neighborhoods — not only a handful downtown — we expect food-related tourism spending to spread more widely. This will be verified through future pilots; we do not claim results or economic impact at this stage.",
        "여행자가 일부 가게뿐 아니라 각 지역의 현지 가게를 선택할 수 있게 되면, 음식을 통한 관광 소비가 지역에 퍼질 것으로 기대합니다. 효과는 향후 실증으로 검증하며, 현시점에서 실적이나 경제 효과를 나타내는 것은 아닙니다.",
        "若旅客能選擇各區域的在地店家，期待透過餐飲的觀光消費擴及地方。效果將透過今後的實證驗證，目前並非顯示實績或經濟效果。",
        "若游客能选择各区域的当地店家，期待通过餐饮的旅游消费扩及地方。效果将通过今后的实证验证，目前并非显示实绩或经济效果。",
      ),
    },
  ] satisfies Block[],
  /** 事業計画上の目標値（実績・市場予測ではない） */
  targets: [
    { period: L("半年後", "In 6 months", "6개월 후", "半年後", "半年后"), stores: 50, users: 1000, partners: 5 },
    { period: L("1年後", "In 1 year", "1년 후", "1年後", "1年后"), stores: 100, users: 5000, partners: 10 },
    { period: L("2年後", "In 2 years", "2년 후", "2年後", "2年后"), stores: 300, users: 20000, partners: 30 },
  ],
  targetsTitle: L("事業計画上の目標", "Business plan targets", "사업 계획상 목표", "事業計畫目標", "业务计划目标"),
  targetsNote: L(
    "上記は事業計画上の目標値です。実績値や市場予測ではありません。",
    "These are planning targets — not results or market forecasts.",
    "위는 사업 계획상의 목표치이며 실적이나 시장 예측이 아닙니다.",
    "以上為事業計畫目標值，並非實績或市場預測。",
    "以上为业务计划目标值，并非实绩或市场预测。",
  ),
  targetsCols: {
    stores: L("掲載店舗", "Listed restaurants", "게재 가게", "刊登店家", "刊登店家"),
    users: L("月間利用者", "Monthly users", "월간 이용자", "每月使用者", "每月用户"),
    partners: L("ホテル・観光関連の連携先", "Hotel & tourism partners", "호텔·관광 관련 협력처", "飯店・觀光合作單位", "酒店・旅游合作单位"),
  },
  notEndorsed: L(
    "SAPPORO LOCAL EATS は株式会社NorthPleasure が運営する独立したサービスです。現時点で札幌市との提携・公認・後援を受けているものではありません。",
    "SAPPORO LOCAL EATS is an independent service operated by NorthPleasure Inc. It is not currently partnered with, endorsed or sponsored by the City of Sapporo.",
    "SAPPORO LOCAL EATS는 NorthPleasure Inc.가 운영하는 독립 서비스이며, 현시점에서 삿포로시와의 제휴·공인·후원을 받고 있지 않습니다.",
    "SAPPORO LOCAL EATS 為 NorthPleasure Inc. 營運的獨立服務，目前並未與札幌市合作，亦未獲其認可或贊助。",
    "SAPPORO LOCAL EATS 为 NorthPleasure Inc. 运营的独立服务，目前并未与札幌市合作，亦未获其认可或赞助。",
  ),
};

export const partners = {
  title: L("ホテル・観光事業者の皆さまへ", "For hotels & tourism partners", "호텔·관광 사업자 여러분께", "致飯店・觀光業者", "致酒店・旅游商家"),
  lead: L(
    "「10人で食事できるお店はありますか？」——フロントやコンシェルジュに寄せられる質問に、多言語で答えられるツールとしてご活用ください。ご紹介・掲示は無料です。",
    "\"Is there somewhere 10 of us can eat together?\" Use SAPPORO LOCAL EATS as a multilingual answer to the questions your front desk and concierge receive. Recommending and displaying it is free.",
    "\"10명이 식사할 수 있는 가게가 있나요?\" 프런트나 컨시어지에 들어오는 질문에 다국어로 답할 수 있는 도구로 활용하세요. 소개·게시는 무료입니다.",
    "「有可以10個人用餐的店嗎？」請將本站作為以多語言回答櫃檯與禮賓詢問的工具。介紹與張貼皆免費。",
    "“有可以10个人用餐的店吗？”请将本站作为以多语言回答前台与礼宾询问的工具。介绍与张贴均免费。",
  ),
  steps: [
    {
      id: "share",
      title: L("URL・QRコードで案内", "Share the link or QR code", "URL·QR코드로 안내", "以網址・QR碼介紹", "以网址・二维码介绍"),
      body: L("客室の案内やフロントにQRコードを掲示するだけで、旅行者が自分の言語で検索できます。", "Display the QR code in guest rooms or at the front desk so travelers can search in their own language.", "객실 안내나 프런트에 QR코드를 게시하기만 하면 여행자가 자신의 언어로 검색할 수 있습니다.", "只要在客房或櫃檯張貼QR碼，旅客即可用自己的語言搜尋。", "只要在客房或前台张贴二维码，游客即可用自己的语言搜索。"),
    },
    {
      id: "group",
      title: L("団体客の食事先探しに", "Find venues for group guests", "단체 손님의 식사처 찾기에", "協助團體客找餐廳", "协助团体客找餐厅"),
      body: L("人数・エリア・予算で絞り込み、受け入れ人数と予約先をまとめて確認できます。", "Filter by party size, area and budget, and see capacity and booking options together.", "인원·지역·예산으로 좁혀 수용 인원과 예약처를 함께 확인할 수 있습니다.", "可依人數、區域、預算篩選，一併確認接待人數與預約方式。", "可按人数、区域、预算筛选，一并确认接待人数与预约方式。"),
    },
    {
      id: "feedback",
      title: L("掲載店舗のご推薦", "Recommend restaurants", "게재 가게 추천", "推薦店家", "推荐店家"),
      body: L("旅行者に喜ばれている地元のお店があれば、掲載候補としてお知らせください。", "Tell us about local restaurants your guests love, and we'll consider them for listing.", "여행자에게 호평받는 현지 가게가 있다면 게재 후보로 알려 주세요.", "若有受旅客好評的在地店家，歡迎告訴我們作為刊登候選。", "若有受游客好评的当地店家，欢迎告诉我们作为刊登候选。"),
    },
  ],
};

export const forRestaurants = {
  title: L("飲食店の皆さまへ", "For restaurants", "음식점 여러분께", "致餐廳業者", "致餐厅商家"),
  lead: L(
    "海外からのグループ旅行者に、お店の魅力を多言語で届けませんか。初期の基本掲載は無料です。",
    "Reach groups of travelers from overseas in their own languages. Basic listings are free during the initial period.",
    "해외 그룹 여행자에게 가게의 매력을 다국어로 전하지 않으시겠습니까? 초기 기본 게재는 무료입니다.",
    "以多語言向海外團體旅客傳達店家魅力。初期基本刊登免費。",
    "以多语言向海外团体游客传达店家魅力。初期基本刊登免费。",
  ),
  benefits: [
    { title: L("海外旅行者への情報発信", "Reach overseas travelers", "해외 여행자에게 정보 발신", "向海外旅客發布資訊", "向海外游客发布信息"), body: L("旅行中の検索で見つけてもらえる機会をつくります。", "Get discovered by travelers searching during their trip.", "여행 중 검색으로 발견될 기회를 만듭니다.", "創造在旅途中被搜尋到的機會。", "创造在旅途中被搜索到的机会。") },
    { title: L("グループ旅行者への認知拡大", "Visibility with groups", "그룹 여행자 인지 확대", "提高團體旅客的認知度", "提高团体游客的认知度"), body: L("受け入れ人数や個室の情報を正確に伝え、条件に合う団体からの問い合わせにつなげます。", "Accurate capacity and private-room info connects you with groups that fit.", "수용 인원과 개별실 정보를 정확히 전해 조건에 맞는 단체의 문의로 연결합니다.", "正確傳達接待人數與包廂資訊，連結符合條件的團體洽詢。", "准确传达接待人数与包间信息，连接符合条件的团体咨询。") },
    { title: L("5言語での店舗情報", "Listing in five languages", "5개 언어 가게 정보", "5種語言的店家資訊", "5种语言的店家信息"), body: L("紹介文・メニュー・旅行者向け情報を多言語で掲載します。", "Descriptions, menus and traveler info in five languages.", "소개문·메뉴·여행자용 정보를 다국어로 게재합니다.", "以多語言刊登介紹、菜單與旅客資訊。", "以多语言刊登介绍、菜单与旅客信息。") },
    { title: L("地域発信者との連携機会", "Work with local creators", "지역 크리에이터와의 협력 기회", "與在地創作者合作的機會", "与当地创作者合作的机会"), body: L("グルメ発信者による紹介の機会があります（PR案件は表示を明記）。", "Opportunities for features by local food creators (sponsored content is labeled).", "미식 크리에이터의 소개 기회가 있습니다(PR은 명시).", "有機會獲得美食創作者介紹（PR會明確標示）。", "有机会获得美食创作者介绍（PR会明确标示）。") },
    { title: L("初期掲載無料", "Free basic listing", "초기 게재 무료", "初期免費刊登", "初期免费刊登"), body: L("立ち上げ期間中の基本掲載に費用はかかりません。", "No fee for basic listings during the launch period.", "출시 기간 중 기본 게재에 비용이 들지 않습니다.", "上線期間基本刊登不收費。", "上线期间基本刊登不收费。") },
  ],
};

export type Faq = { q: LText; a: LText; id?: string };

export const faqs: { group: LText; items: Faq[] }[] = [
  {
    group: L("サービスについて", "About the service", "서비스에 대하여", "關於服務", "关于服务"),
    items: [
      {
        id: "demo",
        q: L("掲載されているお店は実在しますか？", "Are the listed restaurants real?", "게재된 가게는 실제로 있나요?", "刊登的店家真的存在嗎？", "刊登的店家真的存在吗？"),
        a: L(
          "現在はプレビュー版のため、掲載している店舗・口コミ・発信者のおすすめは、操作確認用に作成した架空のデモデータです。各画面に「デモ」と表示しています。正式公開時には、確認済みの情報のみを掲載します。",
          "This is a preview, so the restaurants, reviews and creator picks are fictional demo data created for testing, and are marked \"Demo\". At launch, only verified information will be listed.",
          "현재는 미리보기 버전이므로 게재된 가게·리뷰·크리에이터 추천은 동작 확인용으로 만든 가상의 데모 데이터이며 '데모'로 표시되어 있습니다. 정식 공개 시에는 확인된 정보만 게재합니다.",
          "目前為預覽版，刊登的店家、評論與創作者推薦皆為操作確認用的虛構示範資料，並標示「示範」。正式上線時僅刊登已確認的資訊。",
          "目前为预览版，刊登的店家、评论与创作者推荐均为操作确认用的虚构演示数据，并标示“演示”。正式上线时仅刊登已确认的信息。",
        ),
      },
      {
        q: L("このサイトで予約できますか？", "Can I book on this site?", "이 사이트에서 예약할 수 있나요?", "可以在本站預約嗎？", "可以在本站预约吗？"),
        a: L(
          "予約の受付・決済は行っていません。各店舗の公式予約ページや予約サービス、電話など、確認できた予約先をご案内します。",
          "We don't take bookings or payments. We point you to each restaurant's verified booking options — official pages, booking services or phone.",
          "예약 접수·결제는 하지 않습니다. 각 가게의 공식 예약 페이지, 예약 서비스, 전화 등 확인된 예약처를 안내합니다.",
          "本站不受理預約與付款，會引導至各店家已確認的預約方式（官方頁面、預約服務或電話）。",
          "本站不受理预约与付款，会引导至各店家已确认的预约方式（官方页面、预约服务或电话）。",
        ),
      },
      {
        q: L("「グループ最大人数」なら必ず入れますか？", "Does \"max group size\" guarantee a table?", "'그룹 최대 인원'이면 반드시 들어갈 수 있나요?", "「團體最多人數」一定能入座嗎？", "“团体最多人数”一定能入座吗？"),
        a: L(
          "店舗が対応可能な人数であり、リアルタイムの空席を保証するものではありません。必ず事前に予約・確認してください。",
          "It's the most the restaurant can accommodate, not real-time availability. Please always book and confirm in advance.",
          "가게가 대응 가능한 인원이며 실시간 빈자리를 보장하지 않습니다. 반드시 사전에 예약·확인하세요.",
          "此為店家可接待的人數，不保證即時空位。請務必事先預約確認。",
          "此为店家可接待的人数，不保证实时空位。请务必事先预约确认。",
        ),
      },
      {
        q: L("「要確認」とは何ですか？", "What does \"To be confirmed\" mean?", "'확인 필요'는 무엇인가요?", "「需確認」是什麼意思？", "“需确认”是什么意思？"),
        a: L(
          "店舗から確認が取れていない項目です。対応していると断定できないため、利用前に店舗へお問い合わせください。特に食事制限・アレルギーについては必ずご確認ください。",
          "It means we haven't confirmed that detail with the restaurant. Please ask before visiting — especially about dietary needs and allergies.",
          "가게로부터 확인되지 않은 항목입니다. 이용 전 가게에 문의하세요. 특히 식이 제한·알레르기는 반드시 확인하세요.",
          "表示尚未向店家確認的項目。請在用餐前洽詢店家，特別是飲食限制與過敏。",
          "表示尚未向店家确认的项目。请在用餐前咨询店家，特别是饮食限制与过敏。",
        ),
      },
      {
        q: L("お気に入りはどこに保存されますか？", "Where are my favorites saved?", "즐겨찾기는 어디에 저장되나요?", "收藏儲存在哪裡？", "收藏保存在哪里？"),
        a: L(
          "ログインは不要で、お使いの端末のブラウザ内に保存されます。別の端末とは共有されませんが、共有用のURLを作成できます。",
          "No login needed — they're saved in your browser on this device. They don't sync across devices, but you can create a share link.",
          "로그인 없이 사용 중인 기기의 브라우저에 저장됩니다. 다른 기기와 공유되지 않지만 공유용 URL을 만들 수 있습니다.",
          "無需登入，儲存在您裝置的瀏覽器中。不會同步至其他裝置，但可建立分享網址。",
          "无需登录，保存在您设备的浏览器中。不会同步至其他设备，但可创建分享网址。",
        ),
      },
    ],
  },
  {
    group: L("事業者の方", "For businesses", "사업자 여러분", "業者", "商家"),
    items: [
      {
        q: L("掲載に費用はかかりますか？", "Is there a fee to be listed?", "게재에 비용이 드나요?", "刊登需要費用嗎？", "刊登需要费用吗？"),
        a: L("立ち上げ期間中の基本掲載は無料です。", "Basic listings are free during the launch period.", "출시 기간 중 기본 게재는 무료입니다.", "上線期間基本刊登免費。", "上线期间基本刊登免费。"),
      },
      {
        q: L("検索順位をお金で上げられますか？", "Can I pay to rank higher?", "돈으로 검색 순위를 올릴 수 있나요?", "可以付費提高排名嗎？", "可以付费提高排名吗？"),
        a: L("できません。検索結果は条件一致度や口コミ評価で並べています。", "No. Results are ordered by match and ratings.", "불가능합니다. 검색 결과는 조건 일치도와 리뷰 평점으로 정렬합니다.", "不行。搜尋結果依條件符合度與評分排序。", "不行。搜索结果按条件匹配度与评分排序。"),
      },
      {
        q: L("札幌市の公式サービスですか？", "Is this an official City of Sapporo service?", "삿포로시 공식 서비스인가요?", "這是札幌市官方服務嗎？", "这是札幌市官方服务吗？"),
        a: L(
          "いいえ。株式会社NorthPleasure が運営する独立したサービスです。現時点で札幌市との提携・公認・後援はありません。",
          "No. It's an independent service operated by NorthPleasure Inc., with no partnership, endorsement or sponsorship from the City of Sapporo at this time.",
          "아니요. NorthPleasure Inc.가 운영하는 독립 서비스이며, 현시점에서 삿포로시와의 제휴·공인·후원은 없습니다.",
          "不是。本站為 NorthPleasure Inc. 營運的獨立服務，目前與札幌市無合作、認可或贊助關係。",
          "不是。本站为 NorthPleasure Inc. 运营的独立服务，目前与札幌市无合作、认可或赞助关系。",
        ),
      },
    ],
  },
];

export const company = {
  rows: [
    [L("サービス名", "Service"), L("SAPPORO LOCAL EATS（サッポロローカルイーツ）", "SAPPORO LOCAL EATS")],
    [L("運営会社", "Operator"), L("株式会社NorthPleasure", "NorthPleasure Inc.")],
    [L("コンテンツパートナー", "Content partner"), L("なまらグルメ", "Namara Gourmet")],
    [L("対象地域", "Coverage"), L("北海道札幌市（今後、小樽・函館・旭川など北海道各地へ展開予定）", "Sapporo, Hokkaido (expansion to Otaru, Hakodate, Asahikawa and beyond is planned)")],
    [L("所在地・代表者", "Address / representative"), L("掲載準備中", "To be published")],
    [L("お問い合わせ", "Contact"), L("お問い合わせフォームよりご連絡ください", "Please use the contact form")],
  ] as [LText, LText][],
};

export const legal = {
  privacy: {
    title: L("プライバシーポリシー", "Privacy policy"),
    updated: "2026-12-01",
    body: [
      [L("1. 取得する情報", "1. Information we collect"), L("お問い合わせフォームに入力された氏名・会社名・メールアドレス・電話番号・お問い合わせ内容、口コミ投稿のニックネームと内容、および閲覧・検索・外部予約リンクのクリックなどの利用状況（個人を特定しない形式）を取得します。正確な位置情報は、地図の「現在地を表示」を押した場合にのみブラウザ上で利用し、当社のサーバーには保存しません。", "Names, company names, emails, phone numbers and messages entered in our forms; nicknames and text of reviews; and anonymized usage such as page views, searches and booking-link clicks. Precise location is used in your browser only when you press \"Show my location\" and is not stored on our servers.")],
      [L("2. 利用目的", "2. How we use it"), L("お問い合わせへの回答、掲載に関する連絡、サービスの改善、不正利用の防止のために利用します。", "To respond to inquiries, communicate about listings, improve the service and prevent abuse.")],
      [L("3. 端末内の保存", "3. Data stored on your device"), L("お気に入り・言語設定はお使いのブラウザ（LocalStorage・Cookie）に保存されます。ブラウザの設定から削除できます。", "Favorites and language preference are stored in your browser (LocalStorage and cookies) and can be deleted via browser settings.")],
      [L("4. 第三者提供", "4. Sharing with third parties"), L("法令に基づく場合を除き、本人の同意なく第三者に提供しません。地図表示には OpenStreetMap のタイルを利用しています。", "We do not share personal data without consent except as required by law. Map tiles are provided by OpenStreetMap.")],
      [L("5. お問い合わせ窓口", "5. Contact"), L("本ポリシーに関するお問い合わせは、お問い合わせフォームよりご連絡ください。", "Please use the contact form for questions about this policy.")],
    ] as [LText, LText][],
  },
  terms: {
    title: L("利用規約", "Terms of use"),
    updated: "2026-12-01",
    body: [
      [L("1. 本サービス", "1. The service"), L("SAPPORO LOCAL EATS（以下「本サービス」）は、株式会社NorthPleasure が提供する飲食店情報の検索サービスです。本サービスでは予約の受付・決済を行いません。", "SAPPORO LOCAL EATS (the \"Service\") is a restaurant information service provided by NorthPleasure Inc. The Service does not accept bookings or payments.")],
      [L("2. 掲載情報", "2. Listing information"), L("掲載情報は店舗の申告や公開情報に基づきますが、正確性・最新性を保証するものではありません。受け入れ人数はリアルタイムの空席を示すものではありません。利用前に店舗へご確認ください。", "Information is based on restaurants' own reports and public sources, and accuracy is not guaranteed. Capacity does not indicate real-time availability. Please confirm with the restaurant.")],
      [L("3. 口コミ投稿", "3. Reviews"), L("投稿された口コミは運営による確認後に公開します。宣伝、誹謗中傷、事実と異なる内容などは非公開とする場合があります。", "Reviews are published after moderation. We may withhold advertising, defamatory or false content.")],
      [L("4. 外部サービス", "4. External services"), L("外部の予約サービス等の利用は、各サービスの規約に従ってください。", "Use of external booking services is subject to their own terms.")],
      [L("5. 免責", "5. Disclaimer"), L("本サービスの利用により生じた損害について、当社の故意または重過失による場合を除き責任を負いません。", "We are not liable for damages arising from use of the Service except in cases of our willful misconduct or gross negligence.")],
    ] as [LText, LText][],
  },
};
