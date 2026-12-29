/** 業務ツール（キャスティング管理）のデータ型 */

export type Creator = {
  id: string;
  name: string;
  /** SNSアカウント（@なし） */
  account: string;
  platform: string;
  followers?: number;
  email?: string;
  /** 公式LINEと連携済みの場合の LINE userId */
  lineUserId?: string;
  /** 公式LINEに送ってもらう連携コード */
  lineLinkCode: string;
  /** 発信者専用ページ（/m/[token]）のトークン */
  token: string;
  memo?: string;
  /** ホームページからフォロワー数を取り込んだ日時（アカウント名が同じ発信者と連動） */
  followersSyncedAt?: string;
  /** SNSのプロフィールURL（空ならSNSとアカウントから自動で作る） */
  profileUrl?: string;
  /** アイコン画像を保存した日時（あればアイコンあり。URLのキャッシュ更新にも使う） */
  iconAt?: string;
  /** 飲食店への提案に使う料金（1投稿・税別・円） */
  price?: number;
  active: boolean;
  createdAt: string;
};

export type Restaurant = {
  id: string;
  name: string;
  /** 公式LINEと連携済みの場合の LINE userId（個人で連携） */
  lineUserId?: string;
  /** お店のLINEグループと連携した場合のグループID（こちらが優先。グループ全員に届く） */
  lineGroupId?: string;
  /** 公式LINEに送ってもらう連携コード */
  lineLinkCode?: string;
  contactName?: string;
  email?: string;
  phone?: string;
  address?: string;
  /** 食べログのページ */
  tabelogUrl?: string;
  /** お店のInstagram */
  instagramUrl?: string;
  memo?: string;
  createdAt: string;
};

export type Slot = {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm */
  start: string;
  end: string;
  /** この枠に入れる人数 */
  capacity: number;
};

/** 期間と時間帯から選んでもらう場合の設定 */
export type FlexRange = { from: string; to: string; start?: string; end?: string };

export type FlexSchedule = {
  /** 期間 YYYY-MM-DD */
  from: string;
  to: string;
  /** 撮影できる曜日（0=日〜6=土） */
  weekdays: number[];
  /** 時間帯 HH:mm（この時間の中で撮影が終わる開始時刻を選べる） */
  start: string;
  end: string;
  /** 1回の撮影の長さ（分） */
  durationMin: number;
  /** 開始時刻の刻み（分） */
  stepMin: number;
  /** 同じ時間にお店に入れる人数（同伴者を含む） */
  capacity: number;
  /** 撮影できない日 */
  exclude: string[];
  /**
   * 期間が複数あるとき（例：12/21〜12/29 と 1/5〜1/10）。from/to はその最初〜最後。
   * start/end があればその期間の時間帯（例：同じ期間で 15:00〜17:00 と 17:00〜24:00）。なければ上の start/end
   */
  ranges?: FlexRange[];
};

/** 撮影する店舗（複数店舗のお店で、発信者に選んでもらうとき） */
export type CampaignLocation = {
  id: string;
  /** 例：花川店 */
  name: string;
  address?: string;
  /** 営業時間・撮影できる時間など（発信者に表示） */
  note?: string;
};

export type Campaign = {
  id: string;
  restaurantId: string;
  title: string;
  /** PR内容（お店・メニュー・訴求ポイントなど） */
  description: string;
  /** 発信者への報酬・特典 */
  offer: string;
  /** 投稿条件（形式・タグ・メンションなど） */
  conditions: string;
  slots: Slot[];
  /** 撮影する店舗の選択肢（2つ以上あると、発信者が回答で選ぶ） */
  locations?: CampaignLocation[];
  /** 日時の決め方：fixed＝候補日を決める（既定）／flex＝期間と時間帯から発信者が希望日時を選ぶ */
  scheduling?: "fixed" | "flex";
  flex?: FlexSchedule;
  /** 回答期限 YYYY-MM-DD */
  replyDeadline: string;
  /** 投稿日の候補 YYYY-MM-DD（発信者はこの中から選ぶ） */
  postDates?: string[];
  /** 最後の投稿日（postDates から自動。古い案件では投稿期限） */
  postDeadline: string;
  /** 飲食店向けページ（/p/[token]）のトークン */
  shareToken: string;
  scheduleSharedAt?: string;
  /** この案件のもとになった提案 */
  proposalId?: string;
  /** 飲食店ページで撮影・投稿の状況をリアルタイムに公開する */
  liveShare?: boolean;
  /** 投稿前の動画チェック：なし／飲食店が直接確認／あなたが先に確認してから飲食店へ */
  videoCheck?: "none" | "direct" | "owner_first";
  reportSentAt?: string;
  /** 撮影日時を確定する前に、お店に日程を確認してもらう（最後に送った確認とお店の回答） */
  shopCheck?: {
    sentAt: string;
    /** 自動で送れたか（送れなかったら管理画面から手動で送る） */
    delivered: boolean;
    status: "pending" | "ok" | "change";
    comment?: string;
    name?: string;
    answeredAt?: string;
  };
  /** 撮影日時が決まった人へ送る「撮影の詳細」（撮影内容・メニュー・注意事項など。最後に送った内容） */
  shootBrief?: string;
  /** お店に前日のお知らせを送った、撮影・投稿の日（YYYY-MM-DD） */
  shopNoticeFor?: string;
  /** レポート：サマリー（表紙） */
  reportComment?: string;
  /** レポート：対象期間（空なら投稿日から自動） */
  reportPeriod?: string;
  /** レポート：考察（1行1項目） */
  reportFindings?: string;
  /** レポート：次回施策のご提案（「見出し｜説明」を1行1項目） */
  reportProposals?: string;
  createdAt: string;
};

export type AssignmentStatus = "unsent" | "sent" | "accepted" | "declined";

export type Platform = "instagram" | "tiktok";

export type VideoDecision = {
  status: "ok" | "ng";
  comment?: string;
  at: string;
  by?: "shop" | "admin";
  /** 確認した人の名前（お店のページで入力・任意） */
  name?: string;
  /** 一度OKにしたあと、再撮影などで取り消した（もう一度提出してもらう） */
  revoked?: { okAt: string };
};

/** 発信者が送った動画（1回の提出＝1件） */
export type VideoVersion = {
  id: string;
  /** 再生用のURL（Vercel Blob の公開URL、またはローカル保存の配信URL） */
  url: string;
  /** 保存先での識別子（削除に使う） */
  storageKey: string;
  storage: "blob" | "local" | "demo";
  size: number;
  contentType: string;
  uploadedAt: string;
  /** 投稿に付けるキャプション（動画と一緒に提出・必須。以前の提出にはない場合あり） */
  caption?: string;
  /** あなたのチェック（「先に確認」の案件のみ） */
  owner?: VideoDecision;
  /** 飲食店の確認 */
  shop?: VideoDecision;
  sentToShopAt?: string;
  /** 投稿後に動画ファイルを削除した日時 */
  fileDeletedAt?: string;
};

/** 割合の内訳（年齢・性別・閲覧ソースなど）。pct は 0〜100 */
export type Dist = { label: string; pct: number }[];

/** 数値のインサイト項目（insight-fields.ts の項目と対応） */
export type MetricKey =
  | "views"
  | "viewers"
  | "avgWatchSec"
  | "follows"
  | "likes"
  | "comments"
  | "shares"
  | "saves"
  | "newViewerPct"
  | "nonFollowerPct";

export type DistKey = "sources" | "age" | "gender";

export type Insight = {
  platform: Platform;
  metrics: Partial<Record<MetricKey, number>>;
  dists: Partial<Record<DistKey, Dist>>;
  /** 動画かどうか（Instagramの写真投稿には平均再生時間がない） */
  isVideo?: boolean;
  /** 必要なのにスクショに写っていなかった項目のキー */
  missing: string[];
  /** ai＝スクショから自動読み取り / manual＝管理画面で入力 */
  source: "ai" | "manual";
  /** 読み取りに使ったスクショの枚数 */
  analyzedShots: number;
  aiNote?: string;
  submittedAt: string;
};

/** インサイトのスクリーンショット（画像本体は db の blob に保存） */
export type Shot = {
  id: string;
  assignmentId: string;
  creatorId: string;
  via: "web" | "line" | "admin";
  mediaType: string;
  bytes: number;
  createdAt: string;
};

export type Assignment = {
  /** 推測できないランダム値（発信者ページのURLにも使用） */
  id: string;
  campaignId: string;
  creatorId: string;
  status: AssignmentStatus;
  sentAt?: string;
  sentVia?: Channel;
  /** 実施済みの投稿としてあなたが登録した（発信者の参加の回答はいらない） */
  recordedPast?: boolean;
  /** 発信者から請求書を受け取った日時（管理画面のチェック） */
  invoiceReceivedAt?: string;
  /** 参加できると回答した枠 */
  availableSlotIds: string[];
  /** 確定した枠 */
  confirmedSlotId?: string;
  /** 電話などで本人と決めたため、確定の連絡を送らずに確定した */
  confirmedOffline?: boolean;
  /** 確定・日程変更の連絡に添えた、あなたからのひとこと */
  confirmNote?: string;
  /** 投稿予定日 YYYY-MM-DD */
  plannedPostDate?: string;
  /** 投稿日は本人に入力してもらう（実施済みの案件として記録し、投稿日を空にしたとき） */
  postDateByCreator?: boolean;
  /** この人だけの報酬・特典（空なら案件の共通の報酬） */
  offer?: string;
  /** 来店人数（本人を含む。1＝本人のみ、2＝同伴1名） */
  partySize?: number;
  /** 来店メモ（お店に表示。例：お子様連れ・ベビーカーあり） */
  partyNote?: string;
  /** 撮影する店舗（campaign.locations の id） */
  locationId?: string;
  /** 撮り直し（再撮影）をお願いした日時と理由。これより前に送られた動画は「前回の撮影分」として扱う */
  reshootAt?: string;
  reshootReason?: string;
  /** 撮り直し前の投稿URL（記録用） */
  previousPostUrl?: string;
  /** 体調不良などで、あなたがこの案件から外した日時と理由（見送りとして扱う） */
  withdrawnAt?: string;
  withdrawReason?: string;
  /** 外す前の撮影日時（記録用） */
  withdrawnSlotId?: string;
  /** お店に確認中の撮影日時・投稿日（まだ発信者には連絡していない） */
  tentativeSlotId?: string;
  tentativePostDate?: string;
  /** 撮影の詳細を送った日時（送れなかったときは briefFailedAt） */
  briefSentAt?: string;
  briefFailedAt?: string;
  note?: string;
  respondedAt?: string;
  confirmedNotifiedAt?: string;
  /** 一度連絡した撮影日時・投稿日（変更・再調整の連絡で「変更前」として使う） */
  previousSlotId?: string;
  previousPostDate?: string;
  /** 確定後に日程を変更して連絡した日時（お店への再共有の目安） */
  scheduleChangedAt?: string;
  /** 投稿日の選び直しをお願いした日時と理由（選び直すと消える） */
  postDateRequestedAt?: string;
  postDateRequestReason?: string;
  /** 投稿日の再調整のお願いを自動で送れなかった日時（手動で送ったら消す） */
  postDateRequestFailedAt?: string;
  /** 日程の再調整のお願いを自動で送れなかった日時（手動で送ったら消す） */
  rescheduleFailedAt?: string;
  /** 発信者が投稿日を選び直した日時と、選び直す前の投稿日 */
  postDateRechosenAt?: string;
  postDateBefore?: string;
  /** 見送りの人にもう一度依頼した日時とひとこと */
  reRequestedAt?: string;
  reRequestNote?: string;
  /** 日程の再調整（選び直し）をお願いした日時と理由 */
  rescheduleRequestedAt?: string;
  rescheduleReason?: string;
  replyRemindedAt?: string;
  shootRemindedAt?: string;
  /** 当日の朝のお知らせを送った日（撮影日・投稿予定日。YYYY-MM-DD） */
  shootDayNotifiedOn?: string;
  postDayNotifiedOn?: string;
  postUrl?: string;
  /** 投稿を確認した日時（あなたが確認・発信者が「投稿しました」と報告。URLがなくても投稿済みにする） */
  postedAt?: string;
  /** 投稿日の翌日に、投稿URLの提出をお願いした日時（1回だけ） */
  postUrlRemindedAt?: string;
  insight?: Insight;
  /** 撮り直し前の投稿のインサイト（記録用。レポートには使わない） */
  previousInsight?: Insight;
  insightRequestedAt?: string;
  insightRemindedAt?: string;
  /** インサイトのリマインドを送らない（あなたが外した人。自動・今すぐのどちらも） */
  noInsightRemind?: boolean;
  /** スクショ不足を発信者に連絡した日時と、そのときの不足項目 */
  missingNotifiedAt?: string;
  missingNotifiedFor?: string;
  /** 投稿した媒体 */
  platform?: Platform;
  /** 投稿前チェック用の動画（新しいものが最後） */
  videos?: VideoVersion[];
  videoRequestedAt?: string;
  videoShopRemindedAt?: string;
  createdAt: string;
};

export type Channel = "line" | "email" | "manual";

export type MessageLog = {
  id: string;
  /** creator / restaurant / admin（あなたへの朝のお知らせ） */
  toKind: "creator" | "restaurant" | "admin";
  toId: string;
  toName: string;
  channel: Channel;
  ok: boolean;
  /** 何の連絡か */
  purpose: string;
  text: string;
  error?: string;
  createdAt: string;
};

/** 管理画面で編集したメッセージの文面（id はテンプレートの種類） */
export type TemplateOverride = {
  id: string;
  subject?: string;
  body: string;
  updatedAt: string;
};

/** 提案の共通設定（料金の計算・資料の備考） */
export type ProposalSettings = {
  id: "proposal";
  /** 消費税率（%） */
  taxRate: number;
  /** ディレクション費など、提案ごとに加える固定費（税別・円。0なら載せない） */
  directionFee: number;
  directionFeeLabel: string;
  /** 提案の有効期限（日数） */
  validDays: number;
  /** 料金の下に載せる共通の備考（例：二次利用は別途ご相談） */
  notes: string;
  /** 料金表に予想リーチ（インサイト実績からの推計）を載せる */
  showReach?: boolean;
};

/** 料金表の見出しとライトプラン（あなたが編集） */
export type ProposalText = {
  /** 料金表のタイトル（空なら「〇〇様 SNSプロモーション 料金のご案内」） */
  title?: string;
  /** 人数を絞ったプランも載せる場合の発信者と説明 */
  /** microPeople：プランBのマイクロインフルエンサーの人数（0＝なし。未設定ならプランAと同じ） */
  lightPlan?: { creatorIds: string[]; reason?: string; microPeople?: number };
};

export type ProposalDiscount = { kind: "percent" | "yen"; value: number; label?: string };

/** 発信者のPR費用とは別にかかる費用（例：商品代金 3,000円 × 10名分） */
export type ProposalExtra = {
  label: string;
  /** 単価（税別・円） */
  unitPrice: number;
  /** 数量（perPerson のときは使わない） */
  qty: number;
  /** 単位（名分・個・式など） */
  unit?: string;
  /** 数量を発信者の人数（マイクロ調整の人数を含む）に合わせる。プランBは自動でプランBの人数になる */
  perPerson?: boolean;
};

/** 飲食店への提案 */
export type Proposal = {
  id: string;
  restaurantId: string;
  creatorIds: string[];
  /** マイクロインフルエンサー（フォロワー1万人未満）の調整人数（5・10・15。発信者は指定しない） */
  microPeople?: number;
  /** あなたのメモ（提案の狙い・お店の要望など。お店には見えません） */
  request?: string;
  /** 割引（すべてのプランに同じ割引をかける。percent＝小計の〇%引き、yen＝〇円引き・税別） */
  discount?: ProposalDiscount;
  /** PR費用とは別にかかる費用（すべてのプランに入る。割引の対象外） */
  extras?: ProposalExtra[];
  text?: ProposalText;
  shareToken: string;
  sentAt?: string;
  campaignId?: string;
  createdAt: string;
  updatedAt?: string;
};

/** 全体連絡（案件に関係なく、発信者・飲食店にまとめて送るお知らせ） */
export type Broadcast = {
  id: string;
  audience: "creators" | "restaurants";
  /** 件名（本文の最初の【】とメールの件名に入る） */
  title: string;
  /** 本文（宛名と署名は自動で付く） */
  body: string;
  /** 添付した画像（画像置き場のキー。/api/ops/broadcast-image/<キー>.jpg で表示） */
  images?: string[];
  results: { id: string; name: string; ok: boolean; channel: Channel; error?: string; text: string }[];
  createdAt: string;
};

/** 公式LINEで受け取った画像のうち、インサイトとして取り込まなかったもの（管理画面で確認・振り分け） */
export type InboxImage = {
  id: string;
  creatorId: string;
  mediaType: string;
  bytes: number;
  /** AIが見た画像の内容（例：料理の写真） */
  what?: string;
  /** not_insight＝インサイト以外の画像 / no_target＝インサイトだがどの投稿か決められない / unclassified＝判定できなかった */
  reason: "not_insight" | "no_target" | "unclassified";
  /** 確認済み・インサイトに追加済みの日時 */
  doneAt?: string;
  doneNote?: string;
  createdAt: string;
};

/** 管理者（あなた）向けの設定：朝のLINEのお知らせ・カレンダー連携 */
export type AdminSettings = {
  id: "main";
  /** 公式LINEに送ってもらう連携コード */
  lineLinkCode: string;
  /** 連携した管理者のLINE */
  lineUserId?: string;
  /** カレンダー用URLの鍵（URLを知っている人だけが予定を見られる） */
  calendarToken: string;
  /** 朝のお知らせを最後に送った日（同じ日に2回送らない） */
  digestSentOn?: string;
  /** この月（YYYY-MM）は月末のインサイト自動依頼を送らない（年末などで先に送ったとき） */
  insightSkipMonth?: string;
};

export type Collections = {
  creators: Creator;
  restaurants: Restaurant;
  campaigns: Campaign;
  assignments: Assignment;
  messages: MessageLog;
  shots: Shot;
  templates: TemplateOverride;
  settings: ProposalSettings;
  proposals: Proposal;
  broadcasts: Broadcast;
  inbox: InboxImage;
  admin: AdminSettings;
};
export type CollectionName = keyof Collections;
