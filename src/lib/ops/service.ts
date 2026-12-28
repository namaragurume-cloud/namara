import "server-only";
import { syncFollowersFromSite } from "./follower-sync";
import { isPosted } from "./posted";
import { addDays, fmtDate, fmtDateLong, fmtNum, fmtParty, fmtPostDates, fmtSlot, isLastDayOfMonth, jstDate } from "./dates";
import { db } from "./db";
import { broadcastImageUrl } from "./broadcast-images";
import { sendToCreator, sendToRestaurant, withImageLinks, type SendResult } from "./notify";
import { needsInsight } from "./insights";
import { msg } from "./templates";
import type { Msg } from "@/data/ops-templates";
import { candidatesText, findSlot, isFlex } from "./slots";
import { addressFor, locationOf, shopNameFor } from "./locations";
import { adminSettings, sendAdminDigest } from "./admin-notify";
import { cleanupVideos } from "./video";
import { latestVideo, videoEnabled, videoStage } from "./video-state";
import { fieldLabel, isComplete, platformLabel, screenshotGuide } from "./insight-fields";
import { buildReport, pct, pct1 } from "./report";
import type { Assignment, Broadcast, Campaign, Creator, Platform, Restaurant, Slot } from "./types";
import { assignmentUrl, creatorPortalUrl, restaurantPortalUrl } from "./urls";
import { newToken, nowIso } from "./util";

/* ------------------------------------------------------------------ */
/* 読み込み                                                            */
/* ------------------------------------------------------------------ */

export type Row = { a: Assignment; creator: Creator };

export type Bundle = {
  campaign: Campaign;
  restaurant: Restaurant | null;
  rows: Row[];
};

export async function loadBundle(campaignId: string): Promise<Bundle | null> {
  const campaign = await db.get("campaigns", campaignId);
  if (!campaign) return null;
  const [restaurant, assignments, creators] = await Promise.all([
    db.get("restaurants", campaign.restaurantId),
    db.list("assignments"),
    db.list("creators"),
  ]);
  const byId = new Map(creators.map((c) => [c.id, c]));
  const rows = assignments
    .filter((a) => a.campaignId === campaignId)
    .flatMap((a) => {
      const creator = byId.get(a.creatorId);
      return creator ? [{ a, creator }] : [];
    })
    .sort((x, y) => x.creator.name.localeCompare(y.creator.name, "ja"));
  return { campaign, restaurant, rows };
}

export async function findCampaignByShareToken(token: string): Promise<Campaign | null> {
  if (!token) return null;
  return (await db.list("campaigns")).find((c) => c.shareToken === token) ?? null;
}

export async function findCreatorByToken(token: string): Promise<Creator | null> {
  if (!token) return null;
  return (await db.list("creators")).find((c) => c.token === token && c.active) ?? null;
}

/** その人の報酬・特典（個別に決めたものがあればそれ、なければ案件の共通の報酬） */
export const offerOf = (a: Pick<Assignment, "offer">, c: Pick<Campaign, "offer">) => a.offer?.trim() || c.offer;

export const slotById = (c: Campaign, id?: string): Slot | undefined => findSlot(c, id);

/**
 * 投稿日が撮影日より前になっている（撮影日だけ変えて、投稿日が前のまま残っているなど）。
 * この投稿日は使わない：投稿日のリマインド・お知らせを送らず、管理画面で注意を出す。
 */
export function postBeforeShoot(a: Pick<Assignment, "plannedPostDate" | "confirmedSlotId">, c: Campaign): boolean {
  const shoot = slotById(c, a.confirmedSlotId)?.date;
  return Boolean(a.plannedPostDate && shoot && a.plannedPostDate < shoot);
}
export const slotLabel = (c: Campaign, id?: string) => {
  const s = slotById(c, id);
  return s ? fmtSlot(s) : "未定";
};

/* ------------------------------------------------------------------ */
/* 進行状況                                                            */
/* ------------------------------------------------------------------ */

export type Phase = "draft" | "recruiting" | "confirming" | "scheduled" | "insight" | "report" | "done";

export const phaseLabel: Record<Phase, string> = {
  draft: "下書き",
  recruiting: "回答受付中",
  confirming: "日程確定待ち",
  scheduled: "撮影・投稿待ち",
  insight: "インサイト回収中",
  report: "レポート送付待ち",
  done: "完了",
};

export function phaseOf(b: Pick<Bundle, "campaign" | "rows">, today = jstDate()): Phase {
  const { campaign, rows } = b;
  if (campaign.reportSentAt) return "done";
  const sent = rows.filter((r) => r.a.status !== "unsent");
  if (sent.length === 0) return "draft";
  const accepted = rows.filter((r) => r.a.status === "accepted");
  const waiting = rows.filter((r) => r.a.status === "sent");
  const confirmed = accepted.filter((r) => r.a.confirmedNotifiedAt);
  if (confirmed.length === 0) return waiting.length > 0 && campaign.replyDeadline >= today ? "recruiting" : "confirming";
  if (accepted.some((r) => !r.a.confirmedNotifiedAt)) return "confirming";
  if (confirmed.every((r) => isComplete(r.a.insight))) return "report";
  // 投稿済みの人のインサイトを集めはじめたら「インサイト回収中」（未投稿の人への依頼では切り替えない）
  if (confirmed.some((r) => isPosted(r.a) && (r.a.insightRequestedAt || r.a.insight))) return "insight";
  return "scheduled";
}

/* ------------------------------------------------------------------ */
/* 日程の自動割り当て                                                   */
/* ------------------------------------------------------------------ */

/** 来店人数（本人＋同伴者） */
export const partyOf = (a: Pick<Assignment, "partySize">) => Math.max(1, a.partySize ?? 1);

/**
 * 回答（参加できる枠）から撮影枠を割り当てる。
 * 枠の人数は同伴者を含めた来店人数で数える（2名で来る人は2人分）。
 * 確定済みはそのまま。選べる枠が少ない人から順に、空きの多い枠へ入れる。
 */
export function proposeSlots(campaign: Campaign, rows: Row[]): Map<string, string | undefined> {
  const result = new Map<string, string | undefined>();
  // 人数の上限は、撮影店舗があれば店舗ごとに数える
  const used = new Map<string, number>();
  const key = (slotId: string, a: Assignment) => `${slotId}|${locationOf(campaign, a)?.id ?? ""}`;
  const accepted = rows.filter((r) => r.a.status === "accepted");
  for (const r of accepted) {
    if (r.a.confirmedSlotId) {
      result.set(r.a.id, r.a.confirmedSlotId);
      const k = key(r.a.confirmedSlotId, r.a);
      used.set(k, (used.get(k) ?? 0) + partyOf(r.a));
    }
  }
  const flex = isFlex(campaign);
  const valid = { has: (id: string) => Boolean(findSlot(campaign, id)) };
  const pending = accepted
    .filter((r) => !r.a.confirmedSlotId)
    .map((r) => ({ r, opts: r.a.availableSlotIds.filter((id) => valid.has(id)) }))
    .sort((x, y) => x.opts.length - y.opts.length || (x.r.a.respondedAt ?? "").localeCompare(y.r.a.respondedAt ?? ""));
  for (const { r, opts } of pending) {
    const free = opts
      .map((id, order) => ({ id, order, left: (slotById(campaign, id)?.capacity ?? 1) - (used.get(key(id, r.a)) ?? 0) }))
      .filter((o) => o.left >= partyOf(r.a))
      // 期間と時間帯から選ぶ案件は希望の順番どおり、候補日の案件は空きの多い枠から
      .sort((x, y) => (flex ? x.order - y.order : y.left - x.left));
    const pick = free[0]?.id;
    result.set(r.a.id, pick);
    if (pick) used.set(key(pick, r.a), (used.get(key(pick, r.a)) ?? 0) + partyOf(r.a));
  }
  return result;
}

/* ------------------------------------------------------------------ */
/* PR依頼の一括送信                                                    */
/* ------------------------------------------------------------------ */

export type BulkResult = { name: string; result: SendResult }[];

export function prRequestMsg(b: Bundle, creator: Creator, a: Assignment) {
  return msg(a.reRequestedAt ? "prRequestAgain" : "prRequest", {
    ひとこと: a.reRequestNote?.replace(/\r\n?/g, "\n"),
    発信者名: creator.name,
    店舗名: b.restaurant?.name ?? "",
    案件名: b.campaign.title,
    食べログ: b.restaurant?.tabelogUrl,
    Instagram: b.restaurant?.instagramUrl,
    報酬: offerOf(a, b.campaign),
    撮影候補日: candidatesText(b.campaign, jstDate()),
    投稿日: fmtPostDates(b.campaign),
    回答期限: fmtDateLong(b.campaign.replyDeadline),
    URL: assignmentUrl(creator, a),
  });
}

/** 選んだ発信者に依頼を作成し、まだ届いていない人にまとめて送信 */
export async function sendRequests(
  campaignId: string,
  creatorIds: string[],
  offers: Record<string, string> = {},
  notes: Record<string, string> = {},
): Promise<BulkResult> {
  const before = await loadBundle(campaignId);
  if (!before) throw new Error("案件が見つかりません");
  const existing = new Map(before.rows.map((r) => [r.creator.id, r.a]));
  for (const id of creatorIds) {
    const prev = existing.get(id);
    if (prev) {
      if (prev.status === "declined") {
        // 見送りの人にもう一度依頼する：回答画面を開き直して「改めてのご相談」を送る
        await db.update("assignments", prev.id, (x) => ({
          ...x,
          status: "unsent",
          availableSlotIds: [],
          respondedAt: undefined,
          note: undefined,
          replyRemindedAt: undefined,
          reRequestedAt: nowIso(),
          reRequestNote: notes[id] || undefined,
          offer: offers[id] !== undefined ? offers[id] || undefined : x.offer,
        }));
      } else if (prev.status === "unsent" && offers[id] !== undefined) {
        // 送れなかった依頼を送り直すときに、個別の報酬を変えた場合
        await db.update("assignments", prev.id, (x) => ({ ...x, offer: offers[id] || undefined }));
      }
      continue;
    }
    const creator = await db.get("creators", id);
    if (!creator) continue;
    await db.put("assignments", {
      id: newToken(),
      campaignId,
      creatorId: id,
      status: "unsent",
      offer: offers[id] || undefined,
      availableSlotIds: [],
      createdAt: nowIso(),
    });
  }
  const b = (await loadBundle(campaignId))!;
  const targets = b.rows.filter((r) => r.a.status === "unsent" && creatorIds.includes(r.creator.id));
  const out: BulkResult = [];
  for (const { a, creator } of targets) {
    const again = Boolean(a.reRequestedAt);
    const result = await sendToCreator(creator, await prRequestMsg(b, creator, a), `${again ? "再依頼" : "PR依頼"}：${b.campaign.title}`);
    if (result.ok) {
      await db.update("assignments", a.id, (x) => ({ ...x, status: x.status === "unsent" ? "sent" : x.status, sentAt: nowIso(), sentVia: result.channel }));
    }
    out.push({ name: creator.name, result });
  }
  return out;
}

/** 手動で送った（コピーして自分のLINE/DMで送った）ことを記録 */
export async function markSentManually(assignmentId: string): Promise<void> {
  await db.update("assignments", assignmentId, (x) => ({
    ...x,
    status: x.status === "unsent" ? "sent" : x.status,
    sentAt: x.sentAt ?? nowIso(),
    sentVia: x.sentVia ?? "manual",
  }));
}

/* ------------------------------------------------------------------ */
/* 発信者の回答                                                        */
/* ------------------------------------------------------------------ */

export async function recordResponse(
  a: Assignment,
  campaign: Campaign,
  input: { accept: boolean; slotIds: string[]; locationId?: string; plannedPostDate?: string; partySize?: number; partyNote?: string; note?: string },
): Promise<void> {
  const valid = { has: (id: string) => Boolean(findSlot(campaign, id)) };
  await db.update("assignments", a.id, (x) => {
    // 確定・通知済みの後は日程を変えさせない（変更は担当者に連絡）
    const locked = Boolean(x.confirmedNotifiedAt);
    return {
      ...x,
      status: locked ? x.status : input.accept ? "accepted" : "declined",
      availableSlotIds: locked ? x.availableSlotIds : input.accept ? input.slotIds.filter((id) => valid.has(id)) : [],
      locationId: locked ? x.locationId : input.accept ? (input.locationId ?? x.locationId) : x.locationId,
      plannedPostDate: input.accept ? input.plannedPostDate || x.plannedPostDate : undefined,
      partySize: input.accept ? (input.partySize ?? x.partySize) : undefined,
      partyNote: input.accept ? input.partyNote : undefined,
      rescheduleRequestedAt: undefined,
      rescheduleFailedAt: undefined,
      note: input.note,
      respondedAt: nowIso(),
      sentAt: x.sentAt ?? nowIso(),
    };
  });
}


/* ------------------------------------------------------------------ */
/* 日程確定 → 発信者へ通知 / 飲食店へ共有                                  */
/* ------------------------------------------------------------------ */

/** 理由・メッセージ：改行を保ち、長いときや複数行のときは「■ 理由：」の次の行から書く */
export function reasonVar(r?: string): string | undefined {
  const t = r?.replace(/\r\n?/g, "\n").trim();
  if (!t) return undefined;
  return t.includes("\n") || t.length > 30 ? `\n${t}` : t;
}

/** あなたからのひとこと（前後に空行を入れて本文に差し込む） */
const noteVar = (a: Assignment) => (a.confirmNote?.trim() ? `\n${a.confirmNote.trim()}\n` : undefined);

/** 文面を編集して {ひとこと} を消していても、ひとことは必ず届ける（宛名の段落のあとに入れる） */
async function withNote(m: Promise<Msg>, a: Assignment): Promise<Msg> {
  const r = await m;
  const note = a.confirmNote?.trim();
  if (!note || r.text.includes(note)) return r;
  const i = r.text.indexOf("\n\n");
  return { ...r, text: i < 0 ? `${note}\n\n${r.text}` : `${r.text.slice(0, i)}\n\n${note}${r.text.slice(i)}` };
}

export function confirmedMsg(b: Bundle, creator: Creator, a: Assignment) {
  const m = msg("confirmed", {
    ひとこと: noteVar(a),
    発信者名: creator.name,
    店舗名: shopNameFor(b.restaurant, b.campaign, a),
    住所: addressFor(b.restaurant, b.campaign, a),
    食べログ: b.restaurant?.tabelogUrl,
    Instagram: b.restaurant?.instagramUrl,
    撮影日時: slotLabel(b.campaign, a.confirmedSlotId),
    投稿日: a.plannedPostDate ? fmtDateLong(a.plannedPostDate) : `${fmtPostDates(b.campaign)}のいずれか`,
    投稿条件: b.campaign.conditions,
    URL: assignmentUrl(creator, a),
  });
  return withNote(m, a);
}

/** 撮影の詳細（撮影日時が決まった人へ） */
export function shootBriefMsg(b: Bundle, creator: Creator, a: Assignment, brief: string) {
  return msg("shootBrief", {
    発信者名: creator.name,
    店舗名: shopNameFor(b.restaurant, b.campaign, a),
    撮影日時: slotLabel(b.campaign, a.confirmedSlotId),
    住所: addressFor(b.restaurant, b.campaign, a),
    詳細: brief,
    URL: assignmentUrl(creator, a),
  });
}

/** 撮影日時が決まった人（確定の連絡済み）に、撮影の詳細を送る */
export async function sendShootBrief(campaignId: string, assignmentIds: string[], brief: string): Promise<BulkResult> {
  const b = await loadBundle(campaignId);
  if (!b) throw new Error("案件が見つかりません");
  await db.update("campaigns", campaignId, (c) => ({ ...c, shootBrief: brief }));
  const out: BulkResult = [];
  for (const { a, creator } of b.rows) {
    if (!assignmentIds.includes(a.id) || a.status !== "accepted" || !a.confirmedNotifiedAt || !a.confirmedSlotId) continue;
    const result = await sendToCreator(creator, await shootBriefMsg(b, creator, a, brief), `撮影の詳細：${b.campaign.title}`);
    await db.update("assignments", a.id, (x) => (result.ok ? { ...x, briefSentAt: nowIso(), briefFailedAt: undefined } : { ...x, briefFailedAt: nowIso() }));
    out.push({ name: creator.name, result });
  }
  return out;
}

export async function confirmSchedule(
  campaignId: string,
  picks: Record<string, { slotId?: string; postDate?: string; note?: string; locationId?: string }>,
  /** 連絡する全員に添えるひとこと */
  commonNote?: string,
  /** 電話などで本人と決めた：連絡は送らず、確定・連絡済みとして記録するだけ */
  silent = false,
): Promise<BulkResult> {
  const b = await loadBundle(campaignId);
  if (!b) throw new Error("案件が見つかりません");
  const out: BulkResult = [];
  for (const { a, creator } of b.rows) {
    if (a.status !== "accepted") continue;
    const pick = picks[a.id];
    if (!pick?.slotId || !slotById(b.campaign, pick.slotId)) continue;
    const newPost = pick.postDate || a.plannedPostDate;
    // 撮影店舗（表で変えたとき）
    const newLoc = pick.locationId && b.campaign.locations?.some((l) => l.id === pick.locationId) ? pick.locationId : a.locationId;
    const locChanged = Boolean(a.confirmedNotifiedAt) && newLoc !== a.locationId;
    // 前に連絡した日程（確定済みなら今の日程、再調整中なら再調整前の日程）
    const prevSlot = a.confirmedNotifiedAt ? a.confirmedSlotId : a.previousSlotId;
    const prevPost = a.confirmedNotifiedAt ? a.plannedPostDate : a.previousPostDate;
    const changedFromNotified = (Boolean(prevSlot) && (pick.slotId !== prevSlot || newPost !== prevPost)) || locChanged;
    if (a.confirmedNotifiedAt && !changedFromNotified) {
      continue; // 連絡済みで変更なし
    }
    const confirmNote = [commonNote, pick.note].map((s) => s?.trim()).filter(Boolean).join("\n") || undefined;
    const updated = (await db.update("assignments", a.id, (x) => ({ ...x, confirmedSlotId: pick.slotId, plannedPostDate: newPost, confirmNote, locationId: newLoc })))!;
    const isChange = Boolean(prevSlot);
    if (silent) {
      await db.update("assignments", a.id, (x) => ({
        ...x,
        confirmedNotifiedAt: nowIso(),
        confirmedOffline: true,
        previousSlotId: undefined,
        previousPostDate: undefined,
        scheduleChangedAt: isChange ? nowIso() : x.scheduleChangedAt,
      }));
      out.push({ name: creator.name, result: { ok: true, channel: "manual" } });
      continue;
    }
    const message = isChange
      ? await scheduleChangedMsg(b, creator, updated, prevSlot, prevPost)
      : await confirmedMsg(b, creator, updated);
    const result = await sendToCreator(creator, message, `${isChange ? "日程変更" : "撮影日確定"}：${b.campaign.title}`);
    await db.update("assignments", a.id, (x) =>
      result.ok
        ? { ...x, confirmedNotifiedAt: nowIso(), confirmedOffline: undefined, previousSlotId: undefined, previousPostDate: undefined, scheduleChangedAt: isChange ? nowIso() : x.scheduleChangedAt }
        : // 送れなかったら「連絡できず」にして、管理画面から手動で送れるようにする（変更前の日程は残す）
          { ...x, confirmedNotifiedAt: undefined, previousSlotId: prevSlot, previousPostDate: prevPost },
    );
    out.push({ name: creator.name, result });
  }
  return out;
}

export function scheduleChangedMsg(b: Bundle, creator: Creator, a: Assignment, prevSlotId?: string, prevPost?: string) {
  const postLabel = (d?: string) => (d ? fmtDateLong(d) : `${fmtPostDates(b.campaign)}のいずれか`);
  const m = msg("scheduleChanged", {
    ひとこと: noteVar(a),
    発信者名: creator.name,
    店舗名: shopNameFor(b.restaurant, b.campaign, a),
    撮影日時: slotLabel(b.campaign, a.confirmedSlotId),
    撮影日時の変更: prevSlotId && prevSlotId !== a.confirmedSlotId ? `（変更前：${slotLabel(b.campaign, prevSlotId)}）` : "（変更なし）",
    投稿日: postLabel(a.plannedPostDate),
    投稿日の変更: prevPost !== a.plannedPostDate ? `（変更前：${postLabel(prevPost)}）` : "（変更なし）",
    住所: addressFor(b.restaurant, b.campaign, a),
    URL: assignmentUrl(creator, a),
  });
  return withNote(m, a);
}

/** 手動送信用：その依頼に今送るべき連絡（初めての確定か、変更か） */
export function confirmOrChangeMsg(b: Bundle, creator: Creator, a: Assignment) {
  return a.previousSlotId ? scheduleChangedMsg(b, creator, a, a.previousSlotId, a.previousPostDate) : confirmedMsg(b, creator, a);
}

/**
 * 日程の再調整をお願いする：その人の回答画面をもう一度開き、撮影日時を選び直してもらう。
 * 今の日程は「変更前」として残し、選び直した後に確定すると「日程変更」の連絡が届く。
 */
export async function requestReschedule(assignmentId: string, reason?: string, opts: { reshoot?: boolean } = {}): Promise<SendResult> {
  const a = await db.get("assignments", assignmentId);
  if (!a || a.status !== "accepted") throw new Error("参加が決まっている依頼だけ再調整をお願いできます");
  const b = (await loadBundle(a.campaignId))!;
  const creator = b.rows.find((r) => r.a.id === a.id)!.creator;
  const prevSlot = a.confirmedSlotId ?? a.previousSlotId;
  const prevPost = a.confirmedNotifiedAt ? a.plannedPostDate : a.previousPostDate ?? a.plannedPostDate;
  const now = nowIso();
  const updated = (await db.update("assignments", a.id, (x) => ({
    ...x,
    status: "sent" as const,
    availableSlotIds: [],
    confirmedSlotId: undefined,
    confirmedNotifiedAt: undefined,
    previousSlotId: prevSlot,
    previousPostDate: prevPost,
    respondedAt: undefined,
    rescheduleRequestedAt: now,
    rescheduleReason: reason,
    // 撮り直し：新しい撮影・投稿としてやり直す（動画・投稿の報告・リマインドをリセット）
    ...(opts.reshoot
      ? {
          reshootAt: now,
          reshootReason: reason,
          previousPostUrl: x.postUrl ?? x.previousPostUrl,
          postUrl: undefined,
          postedAt: undefined,
          postUrlRemindedAt: undefined,
          // インサイトも新しい投稿のものを集め直す（前回分は記録として残す）
          previousInsight: x.insight ?? x.previousInsight,
          insight: undefined,
          insightRequestedAt: undefined,
          insightRemindedAt: undefined,
          missingNotifiedAt: undefined,
          missingNotifiedFor: undefined,
          shootRemindedAt: undefined,
          shootDayNotifiedOn: undefined,
          postDayNotifiedOn: undefined,
          videoRequestedAt: undefined,
          videoShopRemindedAt: undefined,
          briefSentAt: undefined,
          briefFailedAt: undefined,
        }
      : {}),
  })))!;
  const result = await sendToCreator(creator, await rescheduleRequestMsg(b, creator, updated), `${opts.reshoot ? "再撮影のお願い" : "日程の再調整のお願い"}：${b.campaign.title}`);
  await db.update("assignments", a.id, (x) => ({ ...x, rescheduleFailedAt: result.ok ? undefined : nowIso() }));
  return result;
}

/** 日程の再調整のお願いの文面（手動で送るときにも使う） */
export function rescheduleRequestMsg(b: Bundle, creator: Creator, a: Assignment) {
  const today = jstDate();
  // 撮り直しのお願い中なら、文面を「再撮影のお願い」に
  const reshoot = Boolean(a.reshootAt && a.reshootAt === a.rescheduleRequestedAt);
  return msg(reshoot ? "reshootRequest" : "rescheduleRequest", {
    発信者名: creator.name,
    店舗名: b.restaurant?.name ?? "",
    理由: reasonVar(a.rescheduleReason),
    変更前の撮影日時: a.previousSlotId ? slotLabel(b.campaign, a.previousSlotId) : undefined,
    回答期限: b.campaign.replyDeadline >= today ? fmtDateLong(b.campaign.replyDeadline) : "なるべくお早めに",
    URL: assignmentUrl(creator, a),
    撮影候補日: candidatesText(b.campaign, today),
  });
}

/**
 * 投稿日の再調整：発信者に投稿日だけを選び直してもらう（撮影日時はそのまま）。
 * 発信者が選び直すとすぐ反映し、お店に共有済みなら「お店に再共有」と表示する。
 */
export async function requestPostDateChange(assignmentId: string, reason?: string): Promise<SendResult> {
  const a = await db.get("assignments", assignmentId);
  if (!a || a.status !== "accepted" || !a.confirmedNotifiedAt) throw new Error("撮影日時を確定・連絡済みの人だけ、投稿日の選び直しをお願いできます");
  const b = (await loadBundle(a.campaignId))!;
  const creator = b.rows.find((r) => r.a.id === a.id)!.creator;
  const updated = (await db.update("assignments", a.id, (x) => ({ ...x, postDateRequestedAt: nowIso(), postDateRequestReason: reason })))!;
  const result = await sendToCreator(creator, await postDateRequestMsg(b, creator, updated), `投稿日の再調整のお願い：${b.campaign.title}`);
  // 送れなかったら、管理画面で文面をコピーして送れるようにする（本人のページにはお願いが表示されている）
  await db.update("assignments", a.id, (x) => ({ ...x, postDateRequestFailedAt: result.ok ? undefined : nowIso() }));
  return result;
}

/** 投稿日の再調整のお願いの文面（手動で送るときにも使う） */
export function postDateRequestMsg(b: Bundle, creator: Creator, a: Assignment) {
  const today = jstDate();
  const choices = (b.campaign.postDates ?? []).filter((d) => d >= today);
  return msg("postDateRequest", {
    発信者名: creator.name,
    店舗名: b.restaurant?.name ?? "",
    理由: reasonVar(a.postDateRequestReason),
    現在の投稿日: a.plannedPostDate ? fmtDateLong(a.plannedPostDate) : "未定",
    URL: assignmentUrl(creator, a),
    投稿日: choices.length ? choices.map((d) => fmtDate(d)).join("・") : undefined,
  });
}

/** 発信者が投稿日を選び直した */
export async function rechoosePostDate(a: Assignment, date: string): Promise<void> {
  await db.update("assignments", a.id, (x) => ({
    ...x,
    postDateBefore: x.plannedPostDate,
    plannedPostDate: date,
    postDateRequestedAt: undefined,
    postDateRequestReason: undefined,
    postDateRequestFailedAt: undefined,
    postDateRechosenAt: nowIso(),
    // お店に共有済みなら「お店に再共有」の対象にする
    scheduleChangedAt: x.plannedPostDate !== date ? nowIso() : x.scheduleChangedAt,
    // 当日のお知らせは新しい投稿日で送り直せるように
    postDayNotifiedOn: undefined,
  }));
}

/**
 * 体調不良などで撮影できなかった人を、この案件から外す（見送りとして扱う。もう一度依頼もできる）。
 * お店に日程を共有済みなら「お店に再共有」の対象になる。
 */
export async function withdrawAssignment(assignmentId: string, reason: string | undefined, notify: boolean): Promise<SendResult | null> {
  const a = await db.get("assignments", assignmentId);
  if (!a) throw new Error("依頼が見つかりません");
  const wasConfirmed = Boolean(a.confirmedNotifiedAt);
  await db.update("assignments", a.id, (x) => ({
    ...x,
    status: "declined" as const,
    withdrawnAt: nowIso(),
    withdrawReason: reason,
    withdrawnSlotId: x.confirmedSlotId ?? x.tentativeSlotId,
    confirmedSlotId: undefined,
    confirmedNotifiedAt: undefined,
    tentativeSlotId: undefined,
    rescheduleRequestedAt: undefined,
    postDateRequestedAt: undefined,
    scheduleChangedAt: wasConfirmed ? nowIso() : x.scheduleChangedAt,
  }));
  if (!notify) return null;
  const b = (await loadBundle(a.campaignId))!;
  const creator = b.rows.find((r) => r.a.id === a.id)!.creator;
  return sendToCreator(
    creator,
    await msg("withdrawn", { 発信者名: creator.name, 店舗名: b.restaurant?.name ?? b.campaign.title, 理由: reasonVar(reason) }),
    `参加取り消し：${b.campaign.title}`,
  );
}

/** 手動で確定連絡をしたことにする */
export async function markConfirmedManually(assignmentId: string): Promise<void> {
  await db.update("assignments", assignmentId, (x) => ({
    ...x,
    confirmedNotifiedAt: x.confirmedNotifiedAt ?? nowIso(),
    scheduleChangedAt: x.previousSlotId ? nowIso() : x.scheduleChangedAt,
    previousSlotId: undefined,
    previousPostDate: undefined,
  }));
}

/**
 * お店への日程共有：同じ日時の人をまとめて、名前だけ並べる（ID・投稿日・メモは載せない）
 *   〇11/23(月) 18:30〜20:00（来店 計11名）
 *   ・karina
 *   ・あきら
 */
export function scheduleLines(b: Bundle): string[] {
  return groupedLines(b, b.rows.filter((r) => r.a.status === "accepted"), (a) => a.confirmedSlotId);
}

const atena = (r: Restaurant | null) => (r?.contactName ? `${r.contactName}様` : "ご担当者様");

/** 日程の行（同じ日時ごとに名前をまとめる）。slotOf で、確定済み・確認中のどちらの日時を使うか選ぶ */
function groupedLines(b: Bundle, rows: Row[], slotOf: (a: Assignment) => string | undefined): string[] {
  // 同じ日時・同じ撮影店舗ごとにまとめる
  const groups = new Map<string, { id: string; loc?: string; list: Row[] }>();
  for (const r of rows) {
    const id = slotOf(r.a);
    if (!id || !slotById(b.campaign, id)) continue;
    const loc = locationOf(b.campaign, r.a)?.name;
    const k = `${id}|${loc ?? ""}`;
    const g = groups.get(k) ?? { id, loc, list: [] };
    g.list.push(r);
    groups.set(k, g);
  }
  return [...groups.values()]
    .sort((x, y) => {
      const sx = slotById(b.campaign, x.id)!;
      const sy = slotById(b.campaign, y.id)!;
      return `${sx.date}${sx.start}${x.loc ?? ""}`.localeCompare(`${sy.date}${sy.start}${y.loc ?? ""}`);
    })
    .map(({ id, loc, list }) =>
      [`〇${slotLabel(b.campaign, id)}（${loc && (b.campaign.locations?.length ?? 0) >= 2 ? `${loc}・` : ""}来店 計${list.reduce((n, r) => n + partyOf(r.a), 0)}名）`, ...list.map((r) => `・${r.creator.name}`)].join("\n"),
    );
}

/** お店に確認する日程（まだ発信者に連絡していない人の、確認中の日時） */
export function shopCheckRows(b: Bundle): Row[] {
  return b.rows.filter((r) => r.a.status === "accepted" && !r.a.confirmedNotifiedAt && r.a.tentativeSlotId);
}

export function restaurantScheduleCheckMsg(b: Bundle) {
  return msg("restaurantScheduleCheck", {
    店舗名: b.restaurant?.name ?? "",
    宛名: atena(b.restaurant),
    案件名: b.campaign.title,
    日程一覧: groupedLines(b, shopCheckRows(b), (a) => a.tentativeSlotId).join("\n\n"),
    URL: `${restaurantPortalUrl(b.campaign)}#check`,
  });
}

/**
 * 撮影日時を確定する前に、表で選んだ日程をお店に確認してもらう。
 * 選んだ日時は「確認中」として保存するだけで、発信者には連絡しない。
 */
export async function sendShopCheck(campaignId: string, picks: Record<string, { slotId?: string; postDate?: string; locationId?: string }>): Promise<SendResult> {
  const b0 = await loadBundle(campaignId);
  if (!b0 || !b0.restaurant) throw new Error("案件または店舗が見つかりません");
  for (const { a } of b0.rows) {
    if (a.status !== "accepted" || a.confirmedNotifiedAt) continue;
    const pick = picks[a.id];
    const slotId = pick?.slotId && slotById(b0.campaign, pick.slotId) ? pick.slotId : undefined;
    const loc = pick?.locationId && b0.campaign.locations?.some((l) => l.id === pick.locationId) ? pick.locationId : undefined;
    await db.update("assignments", a.id, (x) => ({ ...x, tentativeSlotId: slotId, tentativePostDate: pick?.postDate || x.tentativePostDate, locationId: loc ?? x.locationId }));
  }
  const b = (await loadBundle(campaignId))!;
  if (shopCheckRows(b).length === 0) throw new Error("撮影日時を選んだ人がいません");
  const result = await sendToRestaurant(b.restaurant!, await restaurantScheduleCheckMsg(b), `日程の確認：${b.campaign.title}`);
  await db.update("campaigns", campaignId, (c) => ({ ...c, shopCheck: { sentAt: nowIso(), delivered: result.ok, status: "pending" } }));
  return result;
}

/** お店が日程の確認に回答した */
export async function answerShopCheck(campaignId: string, ok: boolean, comment?: string, name?: string): Promise<void> {
  await db.update("campaigns", campaignId, (c) =>
    c.shopCheck ? { ...c, shopCheck: { ...c.shopCheck, status: ok ? "ok" : "change", comment, name, answeredAt: nowIso() } } : c,
  );
}

export function restaurantScheduleMsg(b: Bundle) {
  return msg("restaurantSchedule", {
    店舗名: b.restaurant?.name ?? "",
    宛名: atena(b.restaurant),
    案件名: b.campaign.title,
    日程一覧: scheduleLines(b).join("\n\n"),
    URL: restaurantPortalUrl(b.campaign),
  });
}

export async function shareScheduleWithRestaurant(campaignId: string, manual = false): Promise<SendResult | null> {
  const b = await loadBundle(campaignId);
  if (!b || !b.restaurant) throw new Error("案件または店舗が見つかりません");
  const result = manual ? null : await sendToRestaurant(b.restaurant, await restaurantScheduleMsg(b), `日程共有：${b.campaign.title}`);
  if (manual || result?.ok) await db.update("campaigns", campaignId, (c) => ({ ...c, scheduleSharedAt: nowIso() }));
  return result;
}

/* ------------------------------------------------------------------ */
/* レポート                                                            */
/* ------------------------------------------------------------------ */

export function restaurantReportMsg(b: Bundle) {
  const r = buildReport(b);
  return msg("restaurantReport", {
    店舗名: b.restaurant?.name ?? "",
    宛名: atena(b.restaurant),
    案件名: b.campaign.title,
    結果の要約: [
      `■ 投稿数：${r.submitted}件`,
      `■ 合計閲覧数・再生数：${fmtNum(r.views)}回`,
      ...(r.reactions ? [`■ いいね・コメント・保存・シェア：${fmtNum(r.reactions)}件（エンゲージメント率 ${pct(r.er)}）`] : []),
      ...(r.nonFollowerPct !== undefined ? [`■ フォロワー以外への到達：${pct1(r.nonFollowerPct)}`] : []),
    ].join("\n"),
    URL: restaurantPortalUrl(b.campaign),
  });
}

export async function sendReportToRestaurant(campaignId: string, manual = false): Promise<SendResult | null> {
  const b = await loadBundle(campaignId);
  if (!b || !b.restaurant) throw new Error("案件または店舗が見つかりません");
  const result = manual ? null : await sendToRestaurant(b.restaurant, await restaurantReportMsg(b), `レポート送付：${b.campaign.title}`);
  if (manual || result?.ok) await db.update("campaigns", campaignId, (c) => ({ ...c, reportSentAt: nowIso() }));
  return result;
}

/* ------------------------------------------------------------------ */
/* インサイト依頼・リマインド（毎日の自動処理）                            */
/* ------------------------------------------------------------------ */

type Ctx = { campaigns: Map<string, Campaign>; restaurants: Map<string, Restaurant>; creators: Map<string, Creator>; assignments: Assignment[] };

async function loadAll(): Promise<Ctx> {
  const [campaigns, restaurants, creators, assignments] = await Promise.all([
    db.list("campaigns"),
    db.list("restaurants"),
    db.list("creators"),
    db.list("assignments"),
  ]);
  return {
    campaigns: new Map(campaigns.map((c) => [c.id, c])),
    restaurants: new Map(restaurants.map((r) => [r.id, r])),
    creators: new Map(creators.map((c) => [c.id, c])),
    assignments,
  };
}

/**
 * インサイト提出をお願いする投稿の基準（月末の自動送信・「今すぐ提出をお願いする」共通）
 *   1. 撮影日時が確定している（参加確定）
 *   2. 投稿済み：投稿URLの報告・インサイト受領・管理画面で「投稿済み」にした、のどれか
 *      → 投稿予定日を過ぎただけ（まだ投稿の報告がない）ではお願いしない
 *   3. まだお願いしていない・インサイトがそろっていない
 *   4. その案件のレポートをまだお店に送っていない
 */
export function insightRequestable(a: Assignment, c: Campaign | undefined): boolean {
  return Boolean(c && !c.reportSentAt && needsInsight(a) && !a.insightRequestedAt && isPosted(a));
}

function insightDue(ctx: Ctx, campaignId?: string) {
  return ctx.assignments.filter((a) => (!campaignId || a.campaignId === campaignId) && insightRequestable(a, ctx.campaigns.get(a.campaignId)));
}

function groupByCreator(list: Assignment[]) {
  const m = new Map<string, Assignment[]>();
  for (const a of list) m.set(a.creatorId, [...(m.get(a.creatorId) ?? []), a]);
  return m;
}

/** いまインサイト提出をお願いできる投稿の数（全案件） */
export async function insightRequestCount(): Promise<{ posts: number; creators: number }> {
  const due = insightDue(await loadAll());
  return { posts: due.length, creators: new Set(due.map((a) => a.creatorId)).size };
}

/** 月末の自動依頼をする日か（今月は先に送ってお休みにした場合は送らない） */
async function autoInsightToday(today: string): Promise<boolean> {
  if (!isInsightDay(today)) return false;
  const s = await adminSettings().catch(() => null);
  return s?.insightSkipMonth !== today.slice(0, 7);
}

export async function sendInsightRequests(opts: { campaignId?: string } = {}): Promise<BulkResult> {
  const ctx = await loadAll();
  const out: BulkResult = [];
  for (const [creatorId, list] of groupByCreator(insightDue(ctx, opts.campaignId))) {
    const creator = ctx.creators.get(creatorId);
    if (!creator) continue;
    // 投稿ごとに専用のリンクを付ける（どの投稿のスクショか迷わないように）
    const posts = list.map((a) => {
      const c = ctx.campaigns.get(a.campaignId)!;
      const askDate = a.postDateByCreator && !a.plannedPostDate ? "\n※ リンク先で投稿した日も入力してください" : "";
      return `・${ctx.restaurants.get(c.restaurantId)?.name ?? c.title}（撮影 ${slotLabel(c, a.confirmedSlotId)}）\n${assignmentUrl(creator, a)}${askDate}`;
    });
    const result = await sendToCreator(
      creator,
      await msg("insightRequest", {
        発信者名: creator.name,
        投稿一覧: posts.join("\n\n"),
        撮り方: guideLines(list, creator).join("\n"),
        送り方:
          list.length === 1
            ? `上のリンクから送ってください（数字は自動で読み取ります）。${creator.lineUserId ? "このトークに画像を送っていただいてもOKです。" : ""}`
            : "投稿ごとに、それぞれのリンクからその投稿のスクショを送ってください（数字は自動で読み取ります）。",
        URL: creatorPortalUrl(creator),
      }),
      "インサイト提出のお願い",
    );
    if (result.ok) {
      for (const a of list) await db.update("assignments", a.id, (x) => ({ ...x, insightRequestedAt: nowIso() }));
    }
    out.push({ name: creator.name, result });
  }
  return out;
}

/** 依頼文に入れるスクショの撮り方（媒体が分からなければ両方） */
function guideLines(list: Assignment[], creator: Creator): string[] {
  const fromCreator: Platform | undefined = /tiktok/i.test(creator.platform) ? "tiktok" : /instagram/i.test(creator.platform) ? "instagram" : undefined;
  const ps = new Set<Platform>(list.map((a) => a.platform ?? fromCreator).filter((p): p is Platform => Boolean(p)));
  const use: Platform[] = ps.size ? [...ps] : ["instagram", "tiktok"];
  return use.flatMap((p) => [`【${platformLabel[p]}】`, ...screenshotGuide[p].map((g) => `・${g}`)]);
}

const daysSince = (iso: string, today: string) =>
  Math.floor((Date.parse(`${today}T00:00:00+09:00`) - Date.parse(iso)) / 86_400_000);

export async function runReminders(today = jstDate()): Promise<BulkResult> {
  const ctx = await loadAll();
  const tomorrow = addDays(today, 1);
  const out: BulkResult = [];

  for (const a of ctx.assignments) {
    const c = ctx.campaigns.get(a.campaignId);
    const creator = ctx.creators.get(a.creatorId);
    if (!c || !creator || c.reportSentAt) continue;
    const restaurant = ctx.restaurants.get(c.restaurantId)?.name ?? c.title;

    // 回答期限の前日
    if (a.status === "sent" && !a.respondedAt && !a.replyRemindedAt && c.replyDeadline === tomorrow) {
      const result = await sendToCreator(
        creator,
        await msg("replyReminder", { 発信者名: creator.name, 店舗名: restaurant, 回答期限: fmtDateLong(c.replyDeadline), URL: assignmentUrl(creator, a) }),
        `回答リマインド：${c.title}`,
      );
      if (result.ok) await db.update("assignments", a.id, (x) => ({ ...x, replyRemindedAt: nowIso() }));
      out.push({ name: creator.name, result });
    }

    // 撮影の前日
    const slot = slotById(c, a.confirmedSlotId);
    if (a.status === "accepted" && a.confirmedNotifiedAt && !a.shootRemindedAt && slot?.date === tomorrow) {
      const result = await sendToCreator(
        creator,
        await msg("shootReminder", { 発信者名: creator.name, 店舗名: restaurant, 撮影日時: fmtSlot(slot), URL: assignmentUrl(creator, a) }),
        `撮影前日リマインド：${c.title}`,
      );
      if (result.ok) await db.update("assignments", a.id, (x) => ({ ...x, shootRemindedAt: nowIso() }));
      out.push({ name: creator.name, result });
    }
  }

  // 投稿予定日の翌日以降、投稿URLが届いていなければ1回お願い（動画チェックありはOKになっている人だけ）
  for (const a of ctx.assignments) {
    const c = ctx.campaigns.get(a.campaignId);
    const creator = ctx.creators.get(a.creatorId);
    if (!c || !creator || c.reportSentAt || a.status !== "accepted" || !a.confirmedNotifiedAt) continue;
    if (!a.plannedPostDate || a.plannedPostDate >= today || isPosted(a) || a.postUrlRemindedAt) continue;
    if (postBeforeShoot(a, c)) continue;
    if (videoEnabled(c) && videoStage(a, c) !== "approved") continue;
    const result = await sendToCreator(
      creator,
      await msg("postUrlRequest", { 発信者名: creator.name, 店舗名: ctx.restaurants.get(c.restaurantId)?.name ?? c.title, URL: assignmentUrl(creator, a) }),
      `投稿URLのお願い：${c.title}`,
    );
    // 送れなかった場合も、毎日記録が増えないよう1回で止める
    await db.update("assignments", a.id, (x) => ({ ...x, postUrlRemindedAt: nowIso() }));
    out.push({ name: creator.name, result });
  }

  // 動画チェックあり：撮影日の翌日以降、まだ動画がなければ提出をお願い（1回）
  for (const a of ctx.assignments) {
    const c = ctx.campaigns.get(a.campaignId);
    const creator = ctx.creators.get(a.creatorId);
    if (!c || !creator || c.reportSentAt || !videoEnabled(c)) continue;
    const slot = slotById(c, a.confirmedSlotId);
    if (a.status !== "accepted" || !a.confirmedNotifiedAt || !slot || slot.date >= today) continue;
    if (a.videos?.length || a.videoRequestedAt || isPosted(a)) continue;
    const result = await sendToCreator(
      creator,
      await msg("videoRequest", {
        発信者名: creator.name,
        店舗名: ctx.restaurants.get(c.restaurantId)?.name ?? c.title,
        URL: assignmentUrl(creator, a),
        投稿日: a.plannedPostDate ? fmtDate(a.plannedPostDate) : fmtPostDates(c),
      }),
      `動画提出のお願い：${c.title}`,
    );
    if (result.ok) await db.update("assignments", a.id, (x) => ({ ...x, videoRequestedAt: nowIso() }));
    out.push({ name: creator.name, result });
  }

  // お店の動画確認が2日止まっていたら、お店に1回リマインド（案件ごとにまとめて）
  const waitingShop = new Map<string, Assignment[]>();
  for (const a of ctx.assignments) {
    const c = ctx.campaigns.get(a.campaignId);
    if (!c || c.reportSentAt || videoStage(a, c) !== "shop_review" || a.videoShopRemindedAt) continue;
    const since = latestVideo(a)?.sentToShopAt;
    if (!since || daysSince(since, today) < 2) continue;
    waitingShop.set(c.id, [...(waitingShop.get(c.id) ?? []), a]);
  }
  for (const [campaignId, list] of waitingShop) {
    const c = ctx.campaigns.get(campaignId)!;
    const r = ctx.restaurants.get(c.restaurantId);
    if (!r) continue;
    const result = await sendToRestaurant(
      r,
      await msg("restaurantVideoReminder", {
        店舗名: r.name,
        宛名: r.contactName ? `${r.contactName}様` : "ご担当者様",
        件数: String(list.length),
        URL: `${restaurantPortalUrl(c)}#video`,
      }),
      `動画確認のリマインド：${c.title}`,
    );
    // 自動で送れなかった場合も、毎日記録が増えないよう1回で止める（ホームの「あなたがやること」に出ます）
    for (const a of list) await db.update("assignments", a.id, (x) => ({ ...x, videoShopRemindedAt: nowIso() }));
    out.push({ name: r.name, result });
  }

  // インサイト未提出・不足（依頼から3日後に1回）
  const late = ctx.assignments.filter(
    (a) => a.insightRequestedAt && isPosted(a) && needsInsight(a) && !a.noInsightRemind && !a.insightRemindedAt && daysSince(a.insightRequestedAt, today) >= 3 && !ctx.campaigns.get(a.campaignId)?.reportSentAt,
  );
  out.push(...(await sendInsightReminders(ctx, late)));
  return out;
}

/**
 * 撮影日・投稿予定日の当日の朝（毎日の自動処理＝朝9時）
 *  - お店：前日に、明日の撮影（時間帯ごとに誰が何名で来るか）と投稿予定（案件ごとに1通）
 *  - 発信者：その日の投稿予定と、前日のリマインドが届いていない人の撮影（同じ人の複数の案件は1通にまとめる）
 * 同じ日に二度送らないよう、送った日を記録します（送れなかった場合も記録し、管理画面の送信履歴に残ります）。
 */
export async function runTodayNotices(today = jstDate(), opts: { campaignId?: string; preview?: TodayPreview } = {}): Promise<BulkResult> {
  const ctx = await loadAll();
  const out: BulkResult = [];
  const { campaignId, preview } = opts;
  const live = ctx.assignments.filter((a) => {
    const c = ctx.campaigns.get(a.campaignId);
    if (campaignId && a.campaignId !== campaignId) return false;
    return c && !c.reportSentAt && a.status === "accepted" && a.confirmedNotifiedAt && slotById(c, a.confirmedSlotId);
  });
  const tomorrow = addDays(today, 1);
  const shootOn = (a: Assignment, day: string) => slotById(ctx.campaigns.get(a.campaignId)!, a.confirmedSlotId)!.date === day;
  const postOn = (a: Assignment, day: string) => a.plannedPostDate === day && !isPosted(a) && !postBeforeShoot(a, ctx.campaigns.get(a.campaignId)!);
  const isShoot = (a: Assignment) => shootOn(a, today);
  const isPost = (a: Assignment) => postOn(a, today);
  const creatorName = (a: Assignment) => ctx.creators.get(a.creatorId)?.name ?? "";

  // お店：前日の朝に、明日の撮影・投稿予定をお知らせ
  for (const c of ctx.campaigns.values()) {
    if ((campaignId && c.id !== campaignId) || c.reportSentAt || c.shopNoticeFor === tomorrow) continue;
    const r = ctx.restaurants.get(c.restaurantId);
    if (!r) continue;
    const mine = live.filter((a) => a.campaignId === c.id);
    const shoots = mine.filter((a) => shootOn(a, tomorrow));
    const posts = mine.filter((a) => postOn(a, tomorrow));
    if (shoots.length === 0 && posts.length === 0) continue;
    const byTime = new Map<string, Assignment[]>();
    for (const a of shoots) {
      const s = slotById(c, a.confirmedSlotId)!;
      const loc = (c.locations?.length ?? 0) >= 2 ? locationOf(c, a)?.name : undefined;
      const k = `${s.start}〜${s.end}${loc ? `（${loc}）` : ""}`;
      byTime.set(k, [...(byTime.get(k) ?? []), a]);
    }
    const shootText = shoots.length
      ? [
          "■ 明日の撮影",
          ...[...byTime]
            .sort(([x], [y]) => x.localeCompare(y))
            .map(([t, list]) => `${t}　${list.map((a) => `${creatorName(a)}さん（${partyOf(a)}名${a.partyNote ? `・${a.partyNote}` : ""}）`).join("、")}　計${list.reduce((n, a) => n + partyOf(a), 0)}名`),
        ].join("\n")
      : undefined;
    const postText = posts.length ? `■ 明日の投稿予定\n${posts.map((a) => `${creatorName(a)}さん`).join("、")}` : undefined;
    if (preview) {
      preview.restaurants.push(r.name);
      continue;
    }
    const result = await sendToRestaurant(
      r,
      await msg("restaurantToday", {
        店舗名: r.name,
        宛名: r.contactName ? `${r.contactName}様` : "ご担当者様",
        案件名: c.title,
        日付: fmtDate(tomorrow),
        撮影: shootText,
        投稿: postText,
        URL: restaurantPortalUrl(c),
      }),
      `前日のお知らせ：${c.title}`,
    );
    await db.update("campaigns", c.id, (x) => ({ ...x, shopNoticeFor: tomorrow }));
    out.push({ name: r.name, result });
  }

  // 発信者
  // 撮影日：前日のリマインドが届いている人には送らない（届いていない人だけ当日の朝に送る）
  const shootDue = (a: Assignment) => isShoot(a) && a.shootDayNotifiedOn !== today && !a.shootRemindedAt;
  const postDue = (a: Assignment) => isPost(a) && a.postDayNotifiedOn !== today && postReady(a);
  const targets = live.filter((a) => shootDue(a) || postDue(a));
  for (const [creatorId, list] of groupByCreator(targets)) {
    const creator = ctx.creators.get(creatorId);
    if (!creator) continue;
    if (preview) {
      preview.creators.push(creator.name);
      continue;
    }
    const kinds: string[] = [];
    const lines = list.flatMap((a) => {
      const c = ctx.campaigns.get(a.campaignId)!;
      const r = ctx.restaurants.get(c.restaurantId);
      const shop = `${shopNameFor(r, c, a) || c.title}さん`;
      const addr = addressFor(r, c, a);
      const items: string[] = [];
      if (shootDue(a)) {
        const s = slotById(c, a.confirmedSlotId)!;
        kinds.push(`${shop}の撮影日`);
        items.push(`・${shop}の撮影：${s.start}〜${s.end}（${fmtParty(a.partySize)}）${addr ? `\n　住所：${addr}` : ""}\n　${assignmentUrl(creator, a)}`);
      }
      if (postDue(a)) {
        kinds.push(`${shop}の投稿予定日`);
        items.push(`・${shop}の投稿予定日です。投稿したら、ページから投稿URLを送っていただけると助かります\n　${assignmentUrl(creator, a)}`);
      }
      return items;
    });
    const result = await sendToCreator(creator, await msg("creatorToday", { 発信者名: creator.name, 予定: kinds.join("・"), 一覧: lines.join("\n\n") }), "当日のお知らせ");
    for (const a of list) {
      await db.update("assignments", a.id, (x) => ({
        ...x,
        shootDayNotifiedOn: shootDue(a) ? today : x.shootDayNotifiedOn,
        postDayNotifiedOn: postDue(a) ? today : x.postDayNotifiedOn,
      }));
    }
    out.push({ name: creator.name, result });
  }
  return out;

  /** 動画チェックありの案件は、動画がOKになってから「投稿予定日です」と送る */
  function postReady(a: Assignment) {
    const c = ctx.campaigns.get(a.campaignId)!;
    return !videoEnabled(c) || videoStage(a, c) === "approved";
  }
}

/** まだ送っていない今日のお知らせの送り先（送らずに名前だけ集める） */
export type TodayPreview = { restaurants: string[]; creators: string[] };
export async function todayNoticePreview(campaignId?: string, today = jstDate()): Promise<TodayPreview> {
  const preview: TodayPreview = { restaurants: [], creators: [] };
  await runTodayNotices(today, { campaignId, preview });
  return preview;
}

/** インサイト未提出・不足の人へのリマインド（同じ人の複数の投稿は1通にまとめる） */
async function sendInsightReminders(ctx: Ctx, targets: Assignment[]): Promise<BulkResult> {
  const out: BulkResult = [];
  for (const [creatorId, list] of groupByCreator(targets)) {
    const creator = ctx.creators.get(creatorId);
    if (!creator) continue;
    const lines = list.map((a) => {
      const c = ctx.campaigns.get(a.campaignId)!;
      const name = ctx.restaurants.get(c.restaurantId)?.name ?? c.title;
      const state = a.insight ? `${a.insight.missing.map((k) => fieldLabel(a.insight!.platform, k)).join("、")}が足りません` : "未提出";
      const askDate = a.postDateByCreator && !a.plannedPostDate ? "（投稿した日の入力もお願いします）" : "";
      return `・${name}：${state}${askDate}\n${assignmentUrl(creator, a)}`;
    });
    const result = await sendToCreator(creator, await msg("insightReminder", { 発信者名: creator.name, 投稿一覧: lines.join("\n\n"), URL: creatorPortalUrl(creator) }), "インサイト提出リマインド");
    if (result.ok) for (const a of list) await db.update("assignments", a.id, (x) => ({ ...x, insightRemindedAt: nowIso() }));
    out.push({ name: creator.name, result });
  }
  return out;
}

/** 案件の中で、提出をお願い済みなのに未提出・不足の人（今すぐリマインドの対象） */
export function insightRemindTargets(assignments: Assignment[]): Assignment[] {
  return assignments.filter((a) => a.insightRequestedAt && isPosted(a) && needsInsight(a) && !a.noInsightRemind);
}

/** 今すぐリマインド（3日待たずに、何度でも送れる） */
export async function remindInsightsNow(campaignId: string): Promise<BulkResult> {
  const ctx = await loadAll();
  if (ctx.campaigns.get(campaignId)?.reportSentAt) return [];
  return sendInsightReminders(ctx, insightRemindTargets(ctx.assignments.filter((a) => a.campaignId === campaignId)));
}

/**
 * インサイト依頼を送る日か。
 *   OPS_INSIGHT_DAY=last（既定）: 毎月末日 / 数字（例 25）: 毎月その日
 */
export function isInsightDay(today: string): boolean {
  const setting = (process.env.OPS_INSIGHT_DAY || "last").trim();
  if (setting === "last") return isLastDayOfMonth(today);
  const day = Number(setting);
  return Number.isInteger(day) && Number(today.slice(8, 10)) === day;
}

export async function runDaily(today = jstDate()) {
  const reminders = await runReminders(today);
  await cleanupVideos(today).catch((e) => console.error("[video] cleanup", e));
  const insights = (await autoInsightToday(today)) ? await sendInsightRequests() : [];
  const todayNotices = await runTodayNotices(today).catch((e) => {
    console.error("[today] notices", e);
    return [] as BulkResult;
  });
  await sendAdminDigest(today).catch((e) => console.error("[admin] digest", e));
  const followers = await syncFollowersFromSite().catch((e) => {
    console.error("[followers] sync", e);
    return null;
  });
  return { today, reminders: [...reminders, ...todayNotices], insights, followers };
}

/** 全体連絡の宛名（発信者は「〇〇さん」、飲食店は「店舗名＋ご担当者様」） */
export function broadcastTo(kind: "creators" | "restaurants", x: Creator | Restaurant): string {
  if (kind === "creators") return `${x.name}さん`;
  const r = x as Restaurant;
  return `${r.name}\n${r.contactName ? `${r.contactName}様` : "ご担当者様"}`;
}

/** 全体連絡を送る（1人ずつ送り、結果を記録） */
export async function sendBroadcast(audience: "creators" | "restaurants", ids: string[], title: string, body: string, images: string[] = []): Promise<Broadcast> {
  const urls = images.map(broadcastImageUrl);
  const list = audience === "creators" ? await db.list("creators") : await db.list("restaurants");
  const targets = list.filter((x) => ids.includes(x.id));
  const results: Broadcast["results"] = [];
  for (const x of targets) {
    const m = await msg("broadcast", { 宛名: broadcastTo(audience, x), 件名: title, 本文: body });
    const r = audience === "creators" ? await sendToCreator(x as Creator, m, `全体連絡：${title}`, { images: urls }) : await sendToRestaurant(x as Restaurant, m, `全体連絡：${title}`, { images: urls });
    results.push({ id: x.id, name: x.name, ok: r.ok, channel: r.channel, error: r.error, text: withImageLinks(m.text, urls) });
  }
  const b: Broadcast = { id: newToken(), audience, title, body, images: images.length ? images : undefined, results, createdAt: nowIso() };
  await db.put("broadcasts", b);
  return b;
}
