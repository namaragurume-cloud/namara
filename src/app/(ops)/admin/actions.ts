"use server";

import { saveBroadcastImages } from "@/lib/ops/broadcast-images";
import { sendAdminDigest, updateAdminSettings } from "@/lib/ops/admin-notify";
import { redirect } from "next/navigation";
import { z } from "zod";
import { checkPassword, endSession, requireAdmin, startSession } from "@/lib/ops/auth";
import { blobs, db, resetDemo } from "@/lib/ops/db";
import { iconKey } from "@/lib/ops/creator-profile";
import { isPosted } from "@/lib/ops/posted";
import { deleteInbox, inboxData } from "@/lib/ops/inbox";

import { lightMicroOf, microOption } from "@/lib/ops/proposal";
import { isOnSite, syncFollowersFromSite } from "@/lib/ops/follower-sync";
import { isDemo } from "@/lib/ops/demo-flag";
import type { BulkResult } from "@/lib/ops/service";
import {
  requestReschedule,
  loadBundle,
  confirmSchedule,
  markConfirmedManually,
  markSentManually,
  runDaily,
  withdrawAssignment,
  answerShopCheck,
  sendShopCheck,
  sendBroadcast,
  requestPostDateChange,
  sendShootBrief,
  runTodayNotices,
  remindInsightsNow,
  sendInsightRequests,
  sendReportToRestaurant,
  sendRequests,
  shareScheduleWithRestaurant,
} from "@/lib/ops/service";
import { fieldLabel, insightFields, missingKeys, missingLabels, parseDistText } from "@/lib/ops/insight-fields";
import { draftReportText } from "@/lib/ops/ai-report";
import { proposalShareMsg } from "@/lib/ops/proposal-msg";
import { analyzeAssignment, deleteShot, saveShot, ShotError } from "@/lib/ops/insights";
import { askShopAll, deleteAllVideoFiles, markSentToShop, ownerDecide, revokeVideoApproval, shopDecide, VideoError } from "@/lib/ops/video";
import { buildReport } from "@/lib/ops/report";
import { isAiConfigured } from "@/lib/ops/vision";
import { sendToCreator, sendToRestaurant } from "@/lib/ops/notify";
import { msg as tmsg } from "@/lib/ops/templates";
import { templateDefs, TEMPLATE_KEYS, unknownPlaceholders, type TemplateKey } from "@/data/ops-templates";
import { assignmentUrl, creatorPortalUrl } from "@/lib/ops/urls";
import { findSlot, flexDates, flexHasShortWindow, flexSlotId, isFlex } from "@/lib/ops/slots";
import type { Assignment, Campaign, CampaignLocation, Creator, FlexSchedule, Insight, Platform, ProposalExtra, Restaurant, Slot } from "@/lib/ops/types";
import { newLinkCode, newToken, nowIso, shortId } from "@/lib/ops/util";
import { isRateLimited } from "@/lib/spam";
import { jstDate, toInstagramUrl } from "@/lib/ops/dates";
import { headers } from "next/headers";

/* ---------- 共通 ---------- */

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const optStr = (fd: FormData, k: string) => str(fd, k) || undefined;
const optNum = (fd: FormData, k: string) => {
  const v = str(fd, k).replace(/[,，\s]/g, "");
  if (!v) return undefined;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : undefined;
};
const ymd = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

function back(path: string, flash: string): never {
  // 「#見出し」付きのときは、flash をその前に入れる（戻ったときにその場所を表示）
  const [base, hash] = path.split("#");
  const sep = base.includes("?") ? "&" : "?";
  redirect(`${base}${sep}flash=${encodeURIComponent(flash)}${hash ? `#${hash}` : ""}`);
}

/** 送れなかった理由を、わかる言葉にする（元のエラーは送信履歴に残っています） */
function reasonOf(error?: string): string {
  const e = error ?? "";
  if (/LINE push 429/.test(e) && /monthly limit/i.test(e)) return "公式LINEの今月のメッセージ数の上限に達しています（LINE公式アカウントの料金プランで上限を確認・変更してください）";
  if (/LINE push 429/.test(e)) return "公式LINEへの送信が多すぎるため、一時的に送れませんでした（少し待ってからもう一度お試しください）";
  if (/LINE push 401/.test(e)) return "公式LINEの設定（アクセストークン）が正しくありません";
  if (/LINE push 400/.test(e) && /to/i.test(e)) return "LINEの送り先が見つかりません（ブロックされているか、連携が外れている可能性があります）";
  if (/LINE push 403/.test(e)) return "公式LINEから送れませんでした（ブロックされている可能性があります）";
  if (/LINE未連携・メール未登録/.test(e)) return "LINE未連携・メール未登録";
  return e.split(" / ")[0].slice(0, 120) || "不明なエラー";
}

function summarize(label: string, list: BulkResult): string {
  if (list.length === 0) return `${label}：対象者はいませんでした`;
  const ok = list.filter((x) => x.result.ok);
  const line = ok.filter((x) => x.result.channel === "line").length;
  const mail = ok.filter((x) => x.result.channel === "email").length;
  const ng = list.filter((x) => !x.result.ok);
  const lines = [`${label}：${ok.length}件 送信しました（LINE ${line}・メール ${mail}）`];
  if (isDemo() && ok.length) lines.push("※デモのため実際には送信していません（送信履歴に記録のみ）");
  if (ng.length) {
    const reasons = new Map<string, string[]>();
    for (const x of ng) {
      const r = reasonOf(x.result.error);
      reasons.set(r, [...(reasons.get(r) ?? []), x.name]);
    }
    lines.push(`自動送信できなかった人：${ng.map((x) => x.name).join("、")}`);
    for (const [r, names] of reasons) lines.push(`理由：${r}${reasons.size > 1 ? `（${names.join("、")}）` : ""}`);
    lines.push("→ 「文面をコピー」から手動で送ってください（詳しい理由は「送信履歴」に残っています）");
  }
  return (ng.length && !ok.length ? "!" : "") + lines.join("\n");
}

/* ---------- ログイン ---------- */

export async function login(_: unknown, fd: FormData): Promise<{ error?: string }> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(`admin-login:${ip}`)) return { error: "試行回数が多すぎます。10分ほど待ってから再度お試しください。" };
  if (!checkPassword(str(fd, "password"))) return { error: "パスワードが違います" };
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

/* ---------- 発信者 ---------- */

export async function saveCreator(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const name = str(fd, "name");
  const account = str(fd, "account").replace(/^@/, "");
  if (!name) back(id ? `/admin/creators/${id}` : "/admin/creators", "!名前を入力してください");
  const email = optStr(fd, "email");
  if (email && !z.email().safeParse(email).success) back(id ? `/admin/creators/${id}` : "/admin/creators", "!メールアドレスの形式が正しくありません");
  const profileUrl = optStr(fd, "profileUrl");
  if (profileUrl && !/^https?:\/\/\S+$/.test(profileUrl)) back(id ? `/admin/creators/${id}` : "/admin/creators", "!SNSのURLは https:// から入力してください");
  const patch = {
    name,
    account,
    platform: str(fd, "platform") || "Instagram",
    followers: optNum(fd, "followers"),
    email,
    memo: optStr(fd, "memo"),
    price: optNum(fd, "price"),
    profileUrl,
  };
  if (id) {
    const iconAt = await saveIcon(id, fd);
    await db.update("creators", id, (c) => ({ ...c, ...patch, iconAt: iconAt === undefined ? c.iconAt : iconAt || undefined }));
    if (isOnSite(account)) await syncFollowersFromSite().catch(() => null);
    back(`/admin/creators/${id}`, "保存しました");
  }
  const newId = shortId();
  const creator: Creator = { id: newId, ...patch, iconAt: (await saveIcon(newId, fd)) || undefined, token: newToken(), lineLinkCode: newLinkCode(), active: true, createdAt: nowIso() };
  await db.put("creators", creator);
  if (isOnSite(account)) await syncFollowersFromSite().catch(() => null);
  back(`/admin/creators/${creator.id}`, "登録しました。下の「最初の案内文」を本人に送ってください");
}

/**
 * フォームのアイコン画像を保存する。
 * 戻り値：新しい日時（保存した）／""（外した）／undefined（変更なし）
 */
async function saveIcon(creatorId: string, fd: FormData): Promise<string | undefined> {
  if (str(fd, "removeIcon") === "1") {
    await blobs.del(iconKey(creatorId));
    return "";
  }
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(str(fd, "icon"));
  if (!m || m[1].length > 400_000) return undefined;
  await blobs.setForever(iconKey(creatorId), m[1]);
  return nowIso();
}

export async function syncFollowersAction() {
  await requireAdmin();
  const r = await syncFollowersFromSite().catch(() => null);
  if (!r) back("/admin/creators", "!ホームページのフォロワー数を取り込めませんでした。時間をおいてもう一度お試しください");
  back(
    "/admin/creators",
    r.matched === 0
      ? "!ホームページと同じアカウント名の発信者がいませんでした（アカウント名を @なしで登録してください）"
      : `ホームページと連動している${r.matched}人のフォロワー数を取り込みました（変わった人：${r.updated}人）`,
  );
}

/** 1行1人：名前, アカウント, フォロワー数, メール */
export async function importCreators(fd: FormData) {
  await requireAdmin();
  const existing = new Set((await db.list("creators")).map((c) => c.account.toLowerCase()));
  let added = 0;
  const skipped: string[] = [];
  for (const line of str(fd, "rows").split(/\r?\n/)) {
    const cols = line.split(/[,\t、，]/).map((s) => s.trim());
    const [name, rawAccount, followers, email] = cols;
    if (!name) continue;
    const account = (rawAccount ?? "").replace(/^@/, "");
    if (account && existing.has(account.toLowerCase())) {
      skipped.push(name);
      continue;
    }
    const n = Number((followers ?? "").replace(/[,\s]/g, ""));
    await db.put("creators", {
      id: shortId(),
      name,
      account,
      platform: "Instagram",
      followers: Number.isFinite(n) && n > 0 ? n : undefined,
      email: email && z.email().safeParse(email).success ? email : undefined,
      token: newToken(),
      lineLinkCode: newLinkCode(),
      active: true,
      createdAt: nowIso(),
    });
    existing.add(account.toLowerCase());
    added++;
  }
  back("/admin/creators", `${added}人を登録しました${skipped.length ? `\n登録済みのため飛ばした人：${skipped.join("、")}` : ""}`);
}

export async function setCreatorActive(id: string, active: boolean) {
  await requireAdmin();
  await db.update("creators", id, (c) => ({ ...c, active }));
  back(`/admin/creators/${id}`, active ? "依頼対象に戻しました" : "依頼対象から外しました（専用ページも無効になります）");
}

export async function unlinkLine(id: string) {
  await requireAdmin();
  await db.update("creators", id, (c) => ({ ...c, lineUserId: undefined, lineLinkCode: newLinkCode() }));
  back(`/admin/creators/${id}`, "LINE連携を解除しました（連携コードも新しくなりました）");
}

export async function resetCreatorToken(id: string) {
  await requireAdmin();
  await db.update("creators", id, (c) => ({ ...c, token: newToken() }));
  back(`/admin/creators/${id}`, "専用ページのURLを作り直しました。古いURLは使えなくなります");
}

/* ---------- 飲食店 ---------- */

export async function saveRestaurant(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const name = str(fd, "name");
  const path = id ? `/admin/restaurants/${id}` : "/admin/restaurants";
  if (!name) back(path, "!店舗名を入力してください");
  const email = optStr(fd, "email");
  if (email && !z.email().safeParse(email).success) back(path, "!メールアドレスの形式が正しくありません");
  const tabelog = optStr(fd, "tabelogUrl");
  if (tabelog && !z.url().safeParse(tabelog).success) back(path, "!食べログのURLの形式が正しくありません（https:// から貼ってください）");
  const patch = {
    name,
    contactName: optStr(fd, "contactName"),
    email,
    phone: optStr(fd, "phone"),
    address: optStr(fd, "address"),
    tabelogUrl: optStr(fd, "tabelogUrl"),
    instagramUrl: toInstagramUrl(optStr(fd, "instagramUrl")),
    memo: optStr(fd, "memo"),
  };
  if (id) {
    await db.update("restaurants", id, (r) => ({ ...r, ...patch }));
    back(path, "保存しました");
  }
  const r: Restaurant = { id: shortId(), ...patch, lineLinkCode: newLinkCode(), createdAt: nowIso() };
  await db.put("restaurants", r);
  const next = str(fd, "next");
  if (next === "campaign") redirect(`/admin/campaigns/new?restaurant=${r.id}`);
  back(`/admin/restaurants/${r.id}`, "登録しました");
}

/* ---------- 案件 ---------- */

function readSlots(fd: FormData, prev: Slot[] = []): Slot[] {
  const ids = fd.getAll("slotId").map(String);
  const dates = fd.getAll("slotDate").map(String);
  const starts = fd.getAll("slotStart").map(String);
  const ends = fd.getAll("slotEnd").map(String);
  const caps = fd.getAll("slotCapacity").map(String);
  const known = new Set(prev.map((s) => s.id));
  return dates
    .map((date, i) => ({
      id: ids[i] && known.has(ids[i]) ? ids[i] : shortId(),
      date,
      start: starts[i] || "",
      end: ends[i] || "",
      capacity: Math.max(1, Math.min(50, Number(caps[i]) || 1)),
    }))
    .filter((s) => ymd.safeParse(s.date).success)
    .sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`));
}

/** 撮影する店舗の選択肢（名前が空の行は無視。既存の店舗は id を引き継ぐ） */
function readLocations(fd: FormData, prev: CampaignLocation[] = []): CampaignLocation[] {
  const ids = fd.getAll("locId").map(String);
  const names = fd.getAll("locName").map(String);
  const addresses = fd.getAll("locAddress").map(String);
  const notes = fd.getAll("locNote").map(String);
  const known = new Set(prev.map((l) => l.id));
  return names
    .map((name, i) => ({
      id: ids[i] && known.has(ids[i]) ? ids[i] : shortId(),
      name: name.trim().slice(0, 40),
      address: addresses[i]?.trim().slice(0, 120) || undefined,
      note: notes[i]?.replace(/\r\n?/g, "\n").trim().slice(0, 300) || undefined,
    }))
    .filter((l) => l.name)
    .slice(0, 20);
}

export async function saveCampaign(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const path = id ? `/admin/campaigns/${id}/edit` : "/admin/campaigns/new";
  const restaurantId = str(fd, "restaurantId");
  const title = str(fd, "title");
  const replyDeadline = str(fd, "replyDeadline");
  const postDates = [...new Set(fd.getAll("postDates").map(String))].filter((d) => ymd.safeParse(d).success).sort();
  const postDeadline = postDates.at(-1) ?? "";
  if (!restaurantId || !(await db.get("restaurants", restaurantId))) back(path, "!店舗を選んでください");
  if (!title) back(path, "!案件名を入力してください");
  if (!ymd.safeParse(replyDeadline).success) back(path, "!回答期限を入力してください");
  if (postDates.length === 0) back(path, "!投稿日をカレンダーから1日以上選んでください");
  const prev = id ? await db.get("campaigns", id) : null;
  // 店舗のリンク（入力があれば店舗情報に保存。空欄なら登録済みのものをそのまま使う）
  const tabelogUrl = optStr(fd, "tabelogUrl");
  const instagramUrl = toInstagramUrl(optStr(fd, "instagramUrl"));
  if (tabelogUrl && !z.url().safeParse(tabelogUrl).success) back(path, "!食べログのURLの形式が正しくありません（https:// から貼ってください）");
  if (tabelogUrl || instagramUrl) {
    await db.update("restaurants", restaurantId, (r) => ({ ...r, tabelogUrl: tabelogUrl ?? r.tabelogUrl, instagramUrl: instagramUrl ?? r.instagramUrl }));
  }
  const scheduling: "fixed" | "flex" = str(fd, "scheduling") === "flex" ? "flex" : "fixed";
  const slots = readSlots(fd, prev?.slots);
  const locations = readLocations(fd, prev?.locations);
  let flex: FlexSchedule | undefined;
  if (scheduling === "flex") {
    const num = (k: string, d: number, min: number, max: number) => Math.min(max, Math.max(min, Number(str(fd, k)) || d));
    // 期間と時間帯は複数入れられる（空の行は無視）。例：1/15〜1/23 15:00〜17:00 と 1/15〜1/23 17:00〜24:00
    const froms = fd.getAll("flexFrom").map(String);
    const tos = fd.getAll("flexTo").map(String);
    const starts = fd.getAll("flexStart").map(String);
    const ends = fd.getAll("flexEnd").map(String);
    const hm = /^([01]\d|2[0-4]):[0-5]\d$/;
    const ranges = froms
      .map((from, i) => ({ from: from.trim(), to: (tos[i] ?? "").trim(), start: (starts[i] ?? "").trim() || "11:00", end: (ends[i] ?? "").trim() || "21:00" }))
      .filter((r) => r.from || r.to)
      .sort((a, b) => a.from.localeCompare(b.from) || a.start.localeCompare(b.start));
    if (ranges.length === 0 || ranges.some((r) => !ymd.safeParse(r.from).success || !ymd.safeParse(r.to).success || r.from > r.to)) {
      back(path, "!撮影できる期間（開始日・終了日）を入力してください（開始日 ≦ 終了日）");
    }
    if (ranges.some((r) => !hm.test(r.start) || !hm.test(r.end) || r.start >= r.end || r.end > "24:00")) {
      back(path, "!時間帯は「から」より「まで」を後にしてください（24:00まで）");
    }
    flex = {
      from: ranges[0].from,
      to: ranges.reduce((m, r) => (r.to > m ? r.to : m), ranges[0].to),
      ranges,
      start: ranges[0].start,
      end: ranges[0].end,
      weekdays: fd.getAll("flexWeekdays").map(Number).filter((n) => n >= 0 && n <= 6),
      durationMin: num("flexDuration", 60, 15, 600),
      stepMin: num("flexStep", 30, 15, 120),
      capacity: num("flexCapacity", 2, 1, 50),
      exclude: [...new Set(fd.getAll("flexExclude").map(String))].filter((d) => ymd.safeParse(d).success),
    };
    if (flex.weekdays.length === 0) back(path, "!撮影できる曜日を1つ以上選んでください");
    if (flexHasShortWindow(flex)) back(path, "!時間帯が短すぎるものがあります（1回の撮影の長さが入る時間帯にしてください）");
    if (flexDates(flex).length === 0) back(path, "!期間・曜日・撮影できない日の設定で、選べる日がありません");
  } else if (slots.length === 0) back(path, "!撮影候補日を1つ以上入力してください");
  const patch = {
    restaurantId,
    title,
    description: str(fd, "description"),
    offer: str(fd, "offer"),
    conditions: str(fd, "conditions"),
    slots,
    locations: locations.length ? locations : undefined,
    scheduling,
    flex: flex ?? prev?.flex,
    replyDeadline,
    postDates,
    postDeadline,
  };
  if (prev) {
    await db.put("campaigns", { ...prev, ...patch });
    back(`/admin/campaigns/${prev.id}`, "保存しました");
  }
  const proposalId = optStr(fd, "proposalId");
  const c: Campaign = { id: shortId(), ...patch, proposalId, shareToken: newToken(), liveShare: true, createdAt: nowIso() };
  if (proposalId) await db.update("proposals", proposalId, (p) => ({ ...p, campaignId: c.id }));
  await db.put("campaigns", c);
  back(`/admin/campaigns/${c.id}`, "案件を作成しました。次に依頼する発信者を選んで一括送信してください");
}

/** 依頼と、そのスクショ画像もまとめて削除 */
async function removeAssignments(list: Assignment[]) {
  for (const a of list) await deleteAllVideoFiles(a);
  const ids = new Set(list.map((a) => a.id));
  for (const s of (await db.list("shots")).filter((s) => ids.has(s.assignmentId))) await deleteShot(s);
  for (const a of list) await db.remove("assignments", a.id);
}

async function removeCampaign(id: string) {
  await removeAssignments((await db.list("assignments")).filter((a) => a.campaignId === id));
  await db.remove("campaigns", id);
}

export async function deleteCampaign(id: string) {
  await requireAdmin();
  await removeCampaign(id);
  back("/admin", "案件を削除しました");
}

/** 店舗を削除（その店舗の案件・依頼・スクショもすべて削除） */
export async function deleteRestaurant(id: string) {
  await requireAdmin();
  const r = await db.get("restaurants", id);
  if (!r) back("/admin/restaurants", "!店舗が見つかりません");
  const campaigns = (await db.list("campaigns")).filter((c) => c.restaurantId === id);
  for (const c of campaigns) await removeCampaign(c.id);
  await db.remove("restaurants", id);
  back("/admin/restaurants", `「${r.name}」を削除しました${campaigns.length ? `（案件${campaigns.length}件も削除）` : ""}`);
}

/** 発信者を削除（その人への依頼・スクショもすべて削除。レポートの数字からも消えます） */
export async function deleteCreator(id: string) {
  await requireAdmin();
  const c = await db.get("creators", id);
  if (!c) back("/admin/creators", "!発信者が見つかりません");
  const list = (await db.list("assignments")).filter((a) => a.creatorId === id);
  await removeAssignments(list);
  await blobs.del(iconKey(id)).catch(() => {});
  await db.remove("creators", id);
  back("/admin/creators", `「${c.name}」さんを削除しました${list.length ? `（依頼${list.length}件も削除）` : ""}`);
}

export async function sendRequestsAction(campaignId: string, fd: FormData) {
  await requireAdmin();
  const ids = fd.getAll("creatorId").map(String).filter(Boolean);
  if (ids.length === 0) back(`/admin/campaigns/${campaignId}`, "!依頼する発信者を選んでください");
  const offers = Object.fromEntries(ids.map((id) => [id, str(fd, `offer_${id}`)]).filter(([, v]) => v));
  const result = await sendRequests(campaignId, ids, offers);
  back(`/admin/campaigns/${campaignId}`, summarize("PR依頼", result));
}

/** 実施済みの案件に、発信者を「参加・撮影済み」として記録だけ追加する（連絡はしない） */
export async function addPastParticipants(campaignId: string, fd: FormData) {
  await requireAdmin();
  const c = await db.get("campaigns", campaignId);
  if (!c) back("/admin", "!案件が見つかりません");
  const ids = fd.getAll("creatorId").map(String).filter(Boolean);
  if (ids.length === 0) back(`/admin/campaigns/${campaignId}`, "!記録する発信者を選んでください");
  const pastDate = str(fd, "pastDate");
  const pastTime = str(fd, "pastTime");
  const slotId = isFlex(c)
    ? ymd.safeParse(pastDate).success && /^\d{2}:\d{2}$/.test(pastTime)
      ? flexSlotId(pastDate, pastTime)
      : undefined
    : (c.slots.find((s) => s.id === str(fd, "slotId"))?.id ?? c.slots[0]?.id);
  if (isFlex(c) && !slotId) back(`/admin/campaigns/${campaignId}`, "!撮影日と開始時刻を入力してください");
  const postDate = str(fd, "postDate");
  const existing = new Set((await db.list("assignments")).filter((a) => a.campaignId === campaignId).map((a) => a.creatorId));
  let added = 0;
  for (const id of ids) {
    if (existing.has(id) || !(await db.get("creators", id))) continue;
    const t = nowIso();
    await db.put("assignments", {
      id: newToken(),
      campaignId,
      creatorId: id,
      status: "accepted",
      sentAt: t,
      sentVia: "manual",
      recordedPast: true,
      availableSlotIds: slotId ? [slotId] : [],
      confirmedSlotId: slotId,
      plannedPostDate: ymd.safeParse(postDate).success ? postDate : undefined,
      postDateByCreator: ymd.safeParse(postDate).success ? undefined : true,
      respondedAt: t,
      confirmedNotifiedAt: t,
      createdAt: t,
    });
    added++;
  }
  back(`/admin/campaigns/${campaignId}`, `${added}人を実施済みとして記録しました（連絡はしていません）。下の「インサイトのスクショ回収」から各発信者のスクショを追加するか、提出のお願いを送ってください${ymd.safeParse(postDate).success ? "" : "。投稿日は、提出のときに各発信者に入力してもらいます"}`);
}

/** 見送りの人にもう一度依頼する */
export async function reRequestAction(campaignId: string, creatorId: string, fd: FormData) {
  await requireAdmin();
  const note = str(fd, "note");
  const result = await sendRequests(campaignId, [creatorId], {}, note ? { [creatorId]: note } : {});
  back(`/admin/campaigns/${campaignId}`, summarize("再依頼", result));
}

export async function markSentAction(campaignId: string, assignmentId: string) {
  await requireAdmin();
  await markSentManually(assignmentId);
  back(`/admin/campaigns/${campaignId}`, "送信済みにしました");
}

/** 体調不良などで撮影できなかった人を、この案件から外す */
export async function withdrawAction(campaignId: string, assignmentId: string, fd: FormData) {
  await requireAdmin();
  const reason = (str(fd, `withdrawReason_${assignmentId}`) || str(fd, "withdrawReason")).slice(0, 200) || undefined;
  const notify = str(fd, `withdrawNotify_${assignmentId}`) === "on" || str(fd, "withdrawNotify") === "on";
  const a = await db.get("assignments", assignmentId);
  const name = a ? ((await db.get("creators", a.creatorId))?.name ?? "") : "";
  const r = await withdrawAssignment(assignmentId, reason, notify);
  back(
    `/admin/campaigns/${campaignId}`,
    r && !r.ok
      ? `!${name}さんをこの案件から外しました。ただし本人への連絡は自動で送れませんでした（${r.error}）`
      : `${name}さんをこの案件から外しました${notify ? "（本人に連絡しました）" : "（本人への連絡はしていません）"}`,
  );
}

export async function removeAssignment(campaignId: string, assignmentId: string) {
  await requireAdmin();
  await db.remove("assignments", assignmentId);
  back(`/admin/campaigns/${campaignId}`, "依頼を取り消しました（発信者への連絡は必要に応じて行ってください）");
}

/** 撮影日の割り当て表の入力（撮影日時・投稿日・ひとこと） */
function readPicks(fd: FormData) {
  const picks: Record<string, { slotId?: string; postDate?: string; note?: string; locationId?: string }> = {};
  for (const [k, v] of fd.entries()) {
    const m = k.match(/^(slot|post|note|loc)_(.+)$/);
    if (!m) continue;
    const entry = (picks[m[2]] ??= {});
    if (m[1] === "slot") entry.slotId = String(v) || undefined;
    else if (m[1] === "loc") entry.locationId = String(v) || undefined;
    else if (m[1] === "note") entry.note = String(v).trim().slice(0, 1000) || undefined;
    else entry.postDate = ymd.safeParse(String(v)).success ? String(v) : undefined;
  }
  return picks;
}

/** 「連絡」にチェックした人の分だけ（未確定の人だけに送る・確定済みの人を巻き込まない） */
function checkedPicks(fd: FormData) {
  const picks = readPicks(fd);
  return Object.fromEntries(Object.entries(picks).filter(([id]) => fd.get(`send_${id}`)));
}

/** 確定する前に、表で選んだ日程をお店に確認してもらう（発信者には連絡しない） */
export async function shopCheckAction(campaignId: string, fd: FormData) {
  await requireAdmin();
  let r: Awaited<ReturnType<typeof sendShopCheck>>;
  try {
    r = await sendShopCheck(campaignId, readPicks(fd));
  } catch (e) {
    if (e instanceof Error && !("digest" in e)) back(`/admin/campaigns/${campaignId}#shopcheck`, `!${e.message}`);
    throw e;
  }
  back(
    `/admin/campaigns/${campaignId}#shopcheck`,
    r.ok
      ? `お店に${r.channel === "line" ? "公式LINE" : "メール"}で日程の確認をお願いしました。お店の回答はここに表示されます（発信者にはまだ連絡していません）`
      : `!お店に自動で送れませんでした（${r.error}）。下の「文面をコピー」から送ってください`,
  );
}

/** 日程の確認を自分で送った（コピーして送った） */
export async function markShopCheckSentAction(campaignId: string) {
  await requireAdmin();
  await db.update("campaigns", campaignId, (c) => (c.shopCheck ? { ...c, shopCheck: { ...c.shopCheck, delivered: true } } : c));
  back(`/admin/campaigns/${campaignId}#shopcheck`, "送信済みにしました");
}

/** お店からLINEなどで返事が来たときに、代わりに記録する */
export async function recordShopCheckAction(campaignId: string, ok: boolean, fd: FormData) {
  await requireAdmin();
  await answerShopCheck(campaignId, ok, str(fd, "comment") || undefined, "（代理で記録）");
  back(`/admin/campaigns/${campaignId}#shopcheck`, ok ? "お店のOKを記録しました" : "お店の変更希望を記録しました");
}

/** 電話などで本人と決めたとき：連絡は送らず、表の日時で確定する */
export async function confirmOfflineAction(campaignId: string, fd: FormData) {
  await requireAdmin();
  const result = await confirmSchedule(campaignId, checkedPicks(fd), undefined, true);
  back(
    `/admin/campaigns/${campaignId}`,
    result.length ? `${result.map((r) => r.name).join("、")}さんの日程を確定しました（連絡は送っていません）` : "!確定する人がいませんでした（「連絡」にチェックがない、日時を選んでいない、または変更がありません）",
  );
}

export async function confirmScheduleAction(campaignId: string, fd: FormData) {
  await requireAdmin();
  const picks = checkedPicks(fd);
  if (Object.keys(picks).length === 0) back(`/admin/campaigns/${campaignId}`, "!「連絡」にチェックした人がいません");
  const result = await confirmSchedule(campaignId, picks, str(fd, "note").slice(0, 2000) || undefined);
  if (result.length === 0) back(`/admin/campaigns/${campaignId}`, "!連絡する人がいませんでした（チェックした人の日時が「未定」か、確定済みで変更がありません）");
  back(`/admin/campaigns/${campaignId}`, summarize("撮影日の確定連絡", result));
}

export async function rescheduleAction(campaignId: string, assignmentId: string, fd: FormData) {
  await requireAdmin();
  try {
    const r = await requestReschedule(assignmentId, str(fd, "reason") || undefined);
    back(
      `/admin/campaigns/${campaignId}`,
      r.ok
        ? "日程の再調整をお願いしました。選び直した結果は「回答の集計」に集まります"
        : `!回答画面は開きましたが、自動で連絡できませんでした（${r.error}）。本人に直接ご連絡ください`,
    );
  } catch (e) {
    if (e instanceof Error && !("digest" in e)) back(`/admin/campaigns/${campaignId}`, `!${e.message}`);
    throw e;
  }
}

/** 候補日を直したときなど：「連絡」にチェックした人（未確定の人を含む）に、日程をまとめて選び直してもらう */
export async function rechooseAllAction(campaignId: string, fd: FormData) {
  await requireAdmin();
  const ids = Object.keys(checkedPicks(fd));
  if (ids.length === 0) back(`/admin/campaigns/${campaignId}`, "!日程を選び直してもらう人に「連絡」のチェックを入れてください");
  const reason = str(fd, "rechooseReason") || undefined;
  const result: BulkResult = [];
  for (const id of ids) {
    const a = await db.get("assignments", id);
    if (!a || a.campaignId !== campaignId) continue;
    const name = (await db.get("creators", a.creatorId))?.name ?? "";
    try {
      result.push({ name, result: await requestReschedule(id, reason) });
    } catch (e) {
      result.push({ name, result: { ok: false, channel: "manual", error: e instanceof Error ? e.message : String(e) } });
    }
  }
  back(`/admin/campaigns/${campaignId}`, summarize("日程の選び直しのお願い", result));
}

export async function shootBriefAction(campaignId: string, fd: FormData) {
  await requireAdmin();
  const brief = str(fd, "brief").slice(0, 3000);
  const ids = fd.getAll("briefTo").map(String).filter(Boolean);
  if (!brief) back(`/admin/campaigns/${campaignId}#brief`, "!撮影の詳細を入力してください");
  if (ids.length === 0) back(`/admin/campaigns/${campaignId}#brief`, "!送る発信者を選んでください");
  const result = await sendShootBrief(campaignId, ids, brief);
  back(`/admin/campaigns/${campaignId}#brief`, summarize("撮影の詳細", result));
}

/** 撮影の詳細を自分で送った（コピーして送った）ときに、送信済みにする */
export async function markBriefSentAction(campaignId: string, assignmentId: string) {
  await requireAdmin();
  await db.update("assignments", assignmentId, (x) => ({ ...x, briefSentAt: nowIso(), briefFailedAt: undefined }));
  back(`/admin/campaigns/${campaignId}#brief`, "撮影の詳細を送信済みにしました");
}

/**
 * 確定した日程の再調整（まとめて）
 *  - 「撮影日時」にチェック：回答画面をもう一度開き、撮影日時と投稿日を選び直してもらう
 *  - 「投稿日」だけにチェック：撮影日時はそのままで、投稿日だけ選び直してもらう
 */
export async function readjustAction(campaignId: string, fd: FormData) {
  await requireAdmin();
  const to = `/admin/campaigns/${campaignId}#readjust`;
  const what = new Set(fd.getAll("what").map(String));
  const ids = fd.getAll("readjustTo").map(String).filter(Boolean);
  const reshoot = what.has("reshoot");
  if (!reshoot && !what.has("shoot") && !what.has("post")) back(to, "!「撮影日時」「投稿日」「撮り直し」のどれを調整するか選んでください");
  if (ids.length === 0) back(to, "!再調整をお願いする人を選んでください");
  const reason = str(fd, "reason") || undefined;
  const result: BulkResult = [];
  for (const id of ids) {
    const a = await db.get("assignments", id);
    const name = a ? ((await db.get("creators", a.creatorId))?.name ?? "") : "";
    try {
      result.push({
        name,
        result: reshoot ? await requestReschedule(id, reason, { reshoot: true }) : what.has("shoot") ? await requestReschedule(id, reason) : await requestPostDateChange(id, reason),
      });
    } catch (e) {
      result.push({ name, result: { ok: false, channel: "manual", error: e instanceof Error ? e.message : String(e) } });
    }
  }
  back(to, summarize(reshoot ? "撮り直し（再撮影）のお願い" : what.has("shoot") ? "日程（撮影日時・投稿日）の再調整のお願い" : "投稿日の再調整のお願い", result));
}

/** 日程の再調整のお願いを自分で送った（コピーして送った） */
export async function markRescheduleSentAction(campaignId: string, assignmentId: string) {
  await requireAdmin();
  await db.update("assignments", assignmentId, (x) => ({ ...x, rescheduleFailedAt: undefined }));
  back(`/admin/campaigns/${campaignId}#waiting`, "送信済みにしました");
}

/** 選んだ発信者に、投稿日の選び直しをお願いする */
export async function postDateRequestAction(campaignId: string, fd: FormData) {
  await requireAdmin();
  const ids = fd.getAll("postTo").map(String).filter(Boolean);
  if (ids.length === 0) back(`/admin/campaigns/${campaignId}#repost`, "!投稿日を選び直してもらう人を選んでください");
  const reason = str(fd, "reason") || undefined;
  const result: BulkResult = [];
  for (const id of ids) {
    const a = await db.get("assignments", id);
    const name = a ? ((await db.get("creators", a.creatorId))?.name ?? "") : "";
    try {
      result.push({ name, result: await requestPostDateChange(id, reason) });
    } catch (e) {
      result.push({ name, result: { ok: false, channel: "manual", error: e instanceof Error ? e.message : String(e) } });
    }
  }
  back(`/admin/campaigns/${campaignId}#repost`, summarize("投稿日の再調整のお願い", result));
}

/** 投稿日の再調整のお願いを自分で送った（コピーして送った） */
export async function markPostDateRequestSentAction(campaignId: string, assignmentId: string) {
  await requireAdmin();
  await db.update("assignments", assignmentId, (x) => ({ ...x, postDateRequestFailedAt: undefined }));
  back(`/admin/campaigns/${campaignId}#readjust`, "送信済みにしました");
}

/** 投稿日の選び直しのお願いを取り消す */
export async function cancelPostDateRequestAction(campaignId: string, assignmentId: string) {
  await requireAdmin();
  await db.update("assignments", assignmentId, (x) => ({ ...x, postDateRequestedAt: undefined, postDateRequestReason: undefined, postDateRequestFailedAt: undefined }));
  back(`/admin/campaigns/${campaignId}#readjust`, "投稿日の選び直しのお願いを取り消しました（本人への連絡はしていません）");
}

export async function markConfirmedAction(campaignId: string, assignmentId: string) {
  await requireAdmin();
  await markConfirmedManually(assignmentId);
  back(`/admin/campaigns/${campaignId}`, "確定連絡済みにしました");
}

export async function shareScheduleAction(campaignId: string, manual: boolean) {
  await requireAdmin();
  const r = await shareScheduleWithRestaurant(campaignId, manual);
  if (manual) back(`/admin/campaigns/${campaignId}`, "飲食店に送付済みにしました（公式LINEからは送っていません）");
  back(
    `/admin/campaigns/${campaignId}`,
    r?.ok
      ? `飲食店へ撮影日を${r.channel === "line" ? "公式LINE" : "メール"}で共有しました`
      : `!自動で送れませんでした：${r?.error}\n文面をコピーして送り、「飲食店に送付済みにする」を押してください`,
  );
}

export async function setLiveShare(campaignId: string, on: boolean) {
  await requireAdmin();
  await db.update("campaigns", campaignId, (c) => ({ ...c, liveShare: on }));
  back(`/admin/campaigns/${campaignId}`, on ? "飲食店ページで撮影・投稿の状況をリアルタイムに公開しました" : "リアルタイム公開をオフにしました（「共有」した日程だけが表示されます）");
}

export async function insightRequestAction(campaignId: string) {
  await requireAdmin();
  const result = await sendInsightRequests({ campaignId });
  back(`/admin/campaigns/${campaignId}`, summarize("インサイト提出のお願い", result));
}

/** 請求書を受け取った／まだ、を切り替える（チェックリスト） */
export async function setInvoiceAction(campaignId: string, assignmentId: string, received: boolean) {
  await requireAdmin();
  const a = await db.update("assignments", assignmentId, (x) => ({ ...x, invoiceReceivedAt: received ? nowIso() : undefined }));
  const name = a ? (await db.get("creators", a.creatorId))?.name : undefined;
  back(`/admin/campaigns/${campaignId}#invoice`, received ? `${name ?? ""}さんの請求書を「受け取った」にしました` : `${name ?? ""}さんの請求書を「まだ」に戻しました`);
}

export async function setInsightRemindAction(campaignId: string, assignmentId: string, on: boolean) {
  await requireAdmin();
  const a = await db.update("assignments", assignmentId, (x) => ({ ...x, noInsightRemind: on ? undefined : true }));
  const name = a ? (await db.get("creators", a.creatorId))?.name : undefined;
  back(`/admin/campaigns/${campaignId}`, on ? `${name ?? ""}さんをリマインドの対象に戻しました` : `${name ?? ""}さんをリマインドの対象から外しました（自動・今すぐのどちらも送りません）`);
}

/** 朝のお知らせ（お店へ明日の予定・発信者へ今日の予定）を今すぐ送る。送っていない分だけ */
export async function todayNoticeAction(campaignId?: string) {
  await requireAdmin();
  const result = await runTodayNotices(jstDate(), { campaignId });
  const to = campaignId ? `/admin/campaigns/${campaignId}` : "/admin";
  if (result.length === 0) back(to, "!まだ送っていない朝のお知らせはありません");
  back(to, summarize("朝のお知らせ", result));
}

export async function insightRemindAction(campaignId: string) {
  await requireAdmin();
  const result = await remindInsightsNow(campaignId);
  if (result.length === 0) back(`/admin/campaigns/${campaignId}`, "!リマインドする人がいません（提出をお願い済みで、未提出・不足の人が対象です）");
  back(`/admin/campaigns/${campaignId}`, summarize("インサイト提出リマインド", result));
}

export async function saveReportComment(campaignId: string, fd: FormData) {
  await requireAdmin();
  await db.update("campaigns", campaignId, (c) => ({
    ...c,
    reportComment: str(fd, "reportComment") || undefined,
    reportPeriod: str(fd, "reportPeriod") || undefined,
    reportFindings: str(fd, "reportFindings") || undefined,
    reportProposals: str(fd, "reportProposals") || undefined,
  }));
  back(`/admin/campaigns/${campaignId}`, "レポートの文章を保存しました");
}

export async function draftReportAction(campaignId: string) {
  await requireAdmin();
  const b = await loadBundle(campaignId);
  if (!b) back("/admin", "!案件が見つかりません");
  if (!isAiConfigured()) back(`/admin/campaigns/${campaignId}`, "!AIが未設定です（ANTHROPIC_API_KEY）");
  let d;
  try {
    d = await draftReportText(b.campaign, b.restaurant, buildReport(b));
  } catch (e) {
    console.error("[report draft]", e);
    back(`/admin/campaigns/${campaignId}`, "!下書きを作れませんでした。時間をおいてお試しください");
  }
  await db.update("campaigns", campaignId, (c) => ({
    ...c,
    reportComment: d.summary,
    reportFindings: d.findings.join("\n"),
    reportProposals: d.proposals.map((p) => `${p.title}｜${p.body}`).join("\n"),
  }));
  back(`/admin/campaigns/${campaignId}`, "AIで下書きを作りました。内容を確認・修正してから送付してください");
}

export async function sendReportAction(campaignId: string, manual: boolean) {
  await requireAdmin();
  const r = await sendReportToRestaurant(campaignId, manual);
  if (manual) back(`/admin/campaigns/${campaignId}`, "レポートを送付済みにしました");
  back(
    `/admin/campaigns/${campaignId}`,
    r?.ok
      ? `レポートを飲食店へ${r.channel === "line" ? "公式LINE" : "メール"}で送付しました`
      : `!自動で送れませんでした：${r?.error}\n文面をコピーして送り、「送付済みにする」を押してください`,
  );
}

export async function reopenReport(campaignId: string) {
  await requireAdmin();
  await db.update("campaigns", campaignId, (c) => ({ ...c, reportSentAt: undefined }));
  back(`/admin/campaigns/${campaignId}`, "レポートを未送付に戻しました");
}

/* ---------- 依頼1件の手動編集（DMで返事が来た場合など） ---------- */

export async function saveAssignment(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const a = await db.get("assignments", id);
  if (!a) back("/admin", "!依頼が見つかりません");
  const campaign = await db.get("campaigns", a.campaignId);
  const valid = { has: (id: string) => Boolean(campaign && findSlot(campaign, id)) };
  const status = str(fd, "status") as Assignment["status"];
  const confirmDate = str(fd, "confirmDate");
  const confirmTime = str(fd, "confirmTime");
  // 期間と時間帯から選ぶ案件では、日付と時刻を直接指定して確定日時にできる
  const confirmedSlotId =
    campaign && isFlex(campaign) && ymd.safeParse(confirmDate).success && /^\d{2}:\d{2}$/.test(confirmTime) ? flexSlotId(confirmDate, confirmTime) : optStr(fd, "confirmedSlotId");
  const plannedPostDate = optStr(fd, "plannedPostDate");
  await db.put("assignments", {
    ...a,
    status: ["unsent", "sent", "accepted", "declined"].includes(status) ? status : a.status,
    availableSlotIds: fd.getAll("availableSlotIds").map(String).filter((x) => valid.has(x)),
    confirmedSlotId: confirmedSlotId && valid.has(confirmedSlotId) ? confirmedSlotId : undefined,
    plannedPostDate: plannedPostDate && ymd.safeParse(plannedPostDate).success ? plannedPostDate : undefined,
    postUrl: optStr(fd, "postUrl"),
    note: optStr(fd, "note"),
    offer: optStr(fd, "offer"),
    partySize: [1, 2, 3].includes(Number(str(fd, "partySize"))) ? Number(str(fd, "partySize")) : a.partySize,
    partyNote: optStr(fd, "partyNote")?.slice(0, 100),
    locationId: fd.has("locationId") ? campaign?.locations?.find((l) => l.id === str(fd, "locationId"))?.id : a.locationId,
    respondedAt: a.respondedAt ?? (status === "accepted" || status === "declined" ? nowIso() : undefined),
  });
  back(`/admin/campaigns/${a.campaignId}`, "依頼の内容を保存しました");
}

/** インサイトの手入力・修正（スクショを見て担当者が入力） */
export async function saveInsightManual(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const a = await db.get("assignments", id);
  if (!a) back("/admin", "!依頼が見つかりません");
  const platform: Platform = str(fd, "platform") === "tiktok" ? "tiktok" : "instagram";
  const metrics: Insight["metrics"] = {};
  const dists: Insight["dists"] = {};
  for (const f of insightFields[platform]) {
    if (f.kind === "dist") {
      const d = parseDistText(str(fd, f.key));
      if (d.length) dists[f.key] = d;
    } else {
      const raw = str(fd, f.key).replace(/[,，\s%秒]/g, "");
      const n = Number(raw);
      if (raw !== "" && Number.isFinite(n) && n >= 0) metrics[f.key] = n;
    }
  }
  const video = str(fd, "isVideo");
  const insight: Insight = {
    platform,
    metrics,
    dists,
    isVideo: video === "yes" ? true : video === "no" ? false : undefined,
    missing: [],
    source: "manual",
    analyzedShots: a.insight?.analyzedShots ?? 0,
    submittedAt: nowIso(),
  };
  insight.missing = missingKeys(insight);
  const empty = Object.keys(metrics).length === 0 && Object.keys(dists).length === 0;
  await db.update("assignments", a.id, (x) => ({ ...x, platform, insight: empty ? undefined : insight }));
  back(`/admin/assignments/${a.id}`, empty ? "インサイトを空にしました" : insight.missing.length ? `保存しました（足りない項目：${insight.missing.map((k) => fieldLabel(platform, k)).join("、")}）` : "保存しました。すべての項目がそろっています");
}

/** スクショ不足を発信者に連絡 */
export async function notifyMissingAction(id: string) {
  await requireAdmin();
  const a = await db.get("assignments", id);
  const creator = a && (await db.get("creators", a.creatorId));
  if (!a || !creator) back("/admin", "!依頼が見つかりません");
  const c = await db.get("campaigns", a.campaignId);
  const r = c ? await db.get("restaurants", c.restaurantId) : null;
  const missing = a.insight ? missingLabels(a.insight) : [];
  const msg = a.insight
    ? await tmsg("insightMissing", {
        発信者名: creator.name,
        店舗名: r?.name ?? c?.title ?? "PR",
        足りない項目: missing.map((l) => `・${l}`).join("\n"),
        送り先: creator.lineUserId ? "このトークに" : "下のページから",
        URL: assignmentUrl(creator, a),
      })
    : await tmsg("insightReminder", { 発信者名: creator.name, 投稿一覧: `・${r?.name ?? c?.title}：未提出\n${assignmentUrl(creator, a)}`, URL: creatorPortalUrl(creator) });
  const res = await sendToCreator(creator, msg, "インサイト不足の連絡（手動）");
  if (res.ok) await db.update("assignments", a.id, (x) => ({ ...x, missingNotifiedAt: nowIso(), missingNotifiedFor: missing.join(",") }));
  back(`/admin/assignments/${a.id}`, res.ok ? "発信者に連絡しました" : `!自動で送れませんでした：${res.error}`);
}

/* ---------- 動画チェック ---------- */

export async function setVideoCheck(campaignId: string, fd: FormData) {
  await requireAdmin();
  const v = str(fd, "videoCheck");
  const mode = v === "direct" || v === "owner_first" ? v : "none";
  await db.update("campaigns", campaignId, (c) => ({ ...c, videoCheck: mode }));
  back(
    `/admin/campaigns/${campaignId}`,
    mode === "none" ? "動画チェックをなしにしました" : mode === "direct" ? "動画チェック：発信者 → お店が直接確認 にしました" : "動画チェック：発信者 → あなたが確認 → お店 にしました",
  );
}

function sendNote(r: { ok: boolean; channel: string; error?: string } | undefined, who: string) {
  if (!r) return "";
  return r.ok ? `${who}に${r.channel === "line" ? "LINE" : "メール"}で連絡しました` : `!${who}に自動で連絡できませんでした（${r.error}）。手動で連絡してください`;
}

export async function ownerVideoAction(assignmentId: string, versionId: string, ok: boolean, fd: FormData) {
  await requireAdmin();
  const comment = str(fd, "comment") || undefined;
  if (!ok && !comment) back(`/admin/assignments/${assignmentId}`, "!修正してほしい内容を書いてください");
  try {
    const r = await ownerDecide(assignmentId, versionId, ok, comment);
    back(
      `/admin/assignments/${assignmentId}`,
      ok
        ? r.shopSent
          ? "OKにして、お店に確認をお願いしました"
          : "!OKにしました。お店はLINE未連携のため、下の「お店にLINEで送る」から確認をお願いしてください"
        : sendNote(r.creator, "発信者") || "修正をお願いしました",
    );
  } catch (e) {
    if (e instanceof VideoError) back(`/admin/assignments/${assignmentId}`, `!${e.message}`);
    throw e;
  }
}

export async function shopVideoAsAdmin(assignmentId: string, versionId: string, ok: boolean, fd: FormData) {
  await requireAdmin();
  const comment = str(fd, "comment") || undefined;
  if (!ok && !comment) back(`/admin/assignments/${assignmentId}`, "!修正してほしい内容を書いてください");
  try {
    const r = await shopDecide(assignmentId, versionId, ok, comment, "admin");
    back(`/admin/assignments/${assignmentId}`, `お店の確認結果（${ok ? "OK" : "修正"}）を記録しました。${sendNote(r, "発信者").replace(/^!/, "")}`);
  } catch (e) {
    if (e instanceof VideoError) back(`/admin/assignments/${assignmentId}`, `!${e.message}`);
    throw e;
  }
}

/** 一度OKになった動画を取り消し、発信者にもう一度提出してもらう（再撮影など） */
export async function revokeVideoAction(assignmentId: string, fd: FormData) {
  await requireAdmin();
  try {
    const r = await revokeVideoApproval(assignmentId, str(fd, "reason") || undefined, "admin");
    back(`/admin/assignments/${assignmentId}`, `動画のOKを取り消しました。${sendNote(r, "発信者").replace(/^!/, "")}`);
  } catch (e) {
    if (e instanceof VideoError) back(`/admin/assignments/${assignmentId}`, `!${e.message}`);
    throw e;
  }
}

/** お店の確認待ちの動画を、まとめてお店に確認をお願いする */
export async function askShopVideosAction(campaignId: string) {
  await requireAdmin();
  const to = `/admin/campaigns/${campaignId}#video`;
  const r = await askShopAll(campaignId);
  if (!r) back(to, "!案件またはお店が見つかりません");
  if (r.count === 0) back(to, "!お店の確認待ちの動画がありません");
  back(
    to,
    r.result.ok
      ? `お店に動画${r.count}件の確認をお願いしました（${r.result.channel === "line" ? "公式LINE" : "メール"}）`
      : `!お店に自動で送れませんでした：${r.result.error}（お店のLINE連携・メールアドレスをご確認ください）`,
  );
}

export async function markVideoSentAction(assignmentId: string, versionId: string) {
  await requireAdmin();
  await markSentToShop(assignmentId, versionId);
  back(`/admin/assignments/${assignmentId}`, "お店に確認をお願いした、と記録しました");
}

export async function unlinkRestaurantLine(id: string) {
  await requireAdmin();
  await db.update("restaurants", id, (r) => ({ ...r, lineUserId: undefined, lineGroupId: undefined, lineLinkCode: newLinkCode() }));
  back(`/admin/restaurants/${id}`, "LINE連携を解除しました（連携コードも新しくなりました）");
}

/* ---------- 飲食店への提案 ---------- */

export async function saveProposalSettings(fd: FormData) {
  await requireAdmin();
  await db.put("settings", {
    id: "proposal",
    taxRate: Math.min(30, Math.max(0, Number(str(fd, "taxRate")) || 0)),
    directionFee: optNum(fd, "directionFee") ?? 0,
    directionFeeLabel: str(fd, "directionFeeLabel") || "ディレクション費",
    validDays: Math.min(365, Math.max(1, Number(str(fd, "validDays")) || 14)),
    notes: str(fd, "notes"),
    showReach: str(fd, "showReach") === "on",
  });
  back("/admin/settings", "提案の設定を保存しました");
}

export async function createProposal(fd: FormData) {
  await requireAdmin();
  // 料金表に最新のフォロワー数を載せる（ホームページと連動している人だけ）
  await syncFollowersFromSite().catch(() => null);
  let restaurantId = str(fd, "restaurantId");
  const newName = str(fd, "newRestaurant");
  if (!restaurantId && newName) {
    const r: Restaurant = { id: shortId(), name: newName, lineLinkCode: newLinkCode(), createdAt: nowIso() };
    await db.put("restaurants", r);
    restaurantId = r.id;
  }
  if (!restaurantId || !(await db.get("restaurants", restaurantId))) back("/admin/proposals", "!提案する店舗を選ぶか、新しい店舗名を入力してください");
  const creatorIds = fd.getAll("creatorId").map(String).filter(Boolean);
  const microPeople = microOption(Number(str(fd, "microPeople")))?.people;
  if (creatorIds.length === 0 && !microPeople) back("/admin/proposals", "!マイクロインフルエンサーのプランか、提案する発信者を選んでください");
  const p = { id: shortId(), restaurantId, creatorIds, microPeople, request: optStr(fd, "request"), shareToken: newToken(), createdAt: nowIso() };
  await db.put("proposals", p);
  back(`/admin/proposals/${p.id}`, "料金表を作りました。内容を確認して、飲食店に送ってください");
}

export async function saveProposalCreators(id: string, fd: FormData) {
  await requireAdmin();
  const creatorIds = fd.getAll("creatorId").map(String).filter(Boolean);
  const microPeople = microOption(Number(str(fd, "microPeople")))?.people;
  if (creatorIds.length === 0 && !microPeople) back(`/admin/proposals/${id}`, "!マイクロインフルエンサーのプランか、発信者を1人以上選んでください");
  await db.update("proposals", id, (p) => ({
    ...p,
    creatorIds,
    microPeople,
    request: optStr(fd, "request"),
    // ライトプランは、今の発信者に含まれる人だけ残す
    text: p.text?.lightPlan
      ? {
          ...p.text,
          lightPlan: lightOf(p.text.lightPlan.creatorIds.filter((x) => creatorIds.includes(x)), creatorIds, p.text.lightPlan.reason, lightMicroOf(p), microPeople ?? 0),
        }
      : p.text,
    updatedAt: nowIso(),
  }));
  back(`/admin/proposals/${id}`, "プラン・発信者を保存しました（料金表も更新されています）");
}

/**
 * プランB：指定アカウント（プランAの中から）とマイクロの人数。
 * 何も入っていない、またはプランAとまったく同じときは載せない
 */
function lightOf(ids: string[], all: string[], reason: string | undefined, microPeople: number, microA: number) {
  const list = ids.filter((x) => all.includes(x));
  if (list.length === 0 && !microPeople) return undefined;
  if (list.length === all.length && microPeople === microA) return undefined;
  return { creatorIds: list, reason, microPeople };
}

export async function saveProposalText(id: string, fd: FormData) {
  await requireAdmin();
  const p = await db.get("proposals", id);
  if (!p) back("/admin/proposals", "!提案が見つかりません");
  const lightIds = fd.getAll("lightId").map(String);
  await db.update("proposals", id, (x) => ({
    ...x,
    text: {
      title: optStr(fd, "title"),
      lightPlan:
        str(fd, "useLight") === "on"
          ? lightOf(lightIds, p.creatorIds, optStr(fd, "lightReason"), microOption(Number(str(fd, "lightMicro")))?.people ?? 0, p.microPeople ?? 0)
          : undefined,
    },
    updatedAt: nowIso(),
  }));
  back(
    `/admin/proposals/${id}`,
    str(fd, "useLight") === "on" && !lightOf(lightIds, p.creatorIds, undefined, microOption(Number(str(fd, "lightMicro")))?.people ?? 0, p.microPeople ?? 0)
      ? "!料金表を保存しました。プランBは、プランAと同じか何も選ばれていないため載せていません"
      : "料金表を保存しました",
  );
}

/** 見積もりの割引（すべてのプランに同じ割引をかける） */
export async function saveProposalDiscount(id: string, fd: FormData) {
  await requireAdmin();
  const kind = str(fd, "kind");
  const value = Math.floor(Number(str(fd, "value")));
  if (!kind) {
    await db.update("proposals", id, (p) => ({ ...p, discount: undefined, updatedAt: nowIso() }));
    back(`/admin/proposals/${id}`, "割引をなしにしました");
  }
  if (kind !== "percent" && kind !== "yen") back(`/admin/proposals/${id}`, "!割引のしかたを選んでください");
  if (!Number.isFinite(value) || value <= 0) back(`/admin/proposals/${id}`, "!割引の数字を入力してください");
  if (kind === "percent" && value > 100) back(`/admin/proposals/${id}`, "!%引きは100以下で入力してください");
  const label = optStr(fd, "label")?.slice(0, 30);
  await db.update("proposals", id, (p) => ({ ...p, discount: { kind: kind as "percent" | "yen", value, label }, updatedAt: nowIso() }));
  back(`/admin/proposals/${id}`, `割引（${kind === "percent" ? `${value}%引き` : `${value.toLocaleString("ja-JP")}円引き`}）を保存しました。料金表に反映されています`);
}

/** PR費用とは別にかかる費用（項目・単価・数量） */
export async function saveProposalExtras(id: string, fd: FormData) {
  await requireAdmin();
  const path = `/admin/proposals/${id}`;
  const labels = fd.getAll("extraLabel").map(String);
  const prices = fd.getAll("extraUnitPrice").map(String);
  const qtys = fd.getAll("extraQty").map(String);
  const units = fd.getAll("extraUnit").map(String);
  const per = fd.getAll("extraPerPerson").map(String);
  const extras: ProposalExtra[] = [];
  for (let i = 0; i < labels.length && extras.length < 10; i++) {
    const label = labels[i].trim().slice(0, 40);
    const unitPrice = Math.floor(Number(prices[i]));
    const perPerson = per[i] === "1";
    const qty = perPerson ? 0 : Math.floor(Number(qtys[i]));
    if (!label && !prices[i]?.trim()) continue; // 空の行
    if (!label) back(path, "!項目の名前を入れてください");
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) back(path, `!「${label}」の単価を入れてください`);
    if (!perPerson && (!Number.isFinite(qty) || qty <= 0)) back(path, `!「${label}」の数量を入れてください`);
    extras.push({ label, unitPrice, qty, unit: units[i]?.trim().slice(0, 10) || undefined, perPerson: perPerson || undefined });
  }
  await db.update("proposals", id, (p) => ({ ...p, extras: extras.length ? extras : undefined, updatedAt: nowIso() }));
  back(path, extras.length ? `別途費用（${extras.length}項目）を保存しました。料金表に反映されています` : "別途費用をなしにしました");
}

export async function sendProposal(id: string, manual: boolean) {
  await requireAdmin();
  const p = await db.get("proposals", id);
  const r = p ? await db.get("restaurants", p.restaurantId) : null;
  if (!p || !r) back("/admin/proposals", "!提案が見つかりません");
  if (manual) {
    await db.update("proposals", id, (x) => ({ ...x, sentAt: nowIso() }));
    back(`/admin/proposals/${id}`, "送付済みにしました");
  }
  const res = await sendToRestaurant(r, await proposalShareMsg(p, r), `料金のご案内：${r.name}`);
  if (res.ok) await db.update("proposals", id, (x) => ({ ...x, sentAt: nowIso() }));
  back(
    `/admin/proposals/${id}`,
    res.ok ? `飲食店へ${res.channel === "line" ? "公式LINE" : "メール"}で提案を送りました` : `!自動で送れませんでした：${res.error}\n文面をコピーして送り、「送付済みにする」を押してください`,
  );
}

export async function deleteProposal(id: string) {
  await requireAdmin();
  await db.remove("proposals", id);
  back("/admin/proposals", "提案を削除しました");
}

/* ---------- メッセージの文面 ---------- */

export async function saveTemplate(key: TemplateKey, fd: FormData) {
  await requireAdmin();
  const go = (flash: string): never => redirect(`/admin/settings/messages?flash=${encodeURIComponent(flash)}#${key}`);
  if (!TEMPLATE_KEYS.includes(key)) go("!文面が見つかりません");
  const body = String(fd.get("body") ?? "").replace(/\r\n/g, "\n").trim();
  const subject = fd.has("subject") ? String(fd.get("subject") ?? "").trim() : undefined;
  if (!body) go("!本文が空です");
  if (body.length > 4000) go("!本文が長すぎます（4000文字まで）");
  const unknown = [...unknownPlaceholders(body, key), ...(subject ? unknownPlaceholders(subject, key) : [])];
  if (unknown.length) go(`!使えない差し込み項目があります：${[...new Set(unknown)].map((u) => `{${u}}`).join("、")}\n下に出ている項目から選んでください`);
  await db.put("templates", { id: key, body, subject, updatedAt: nowIso() });
  go(`「${templateDefs[key].title}」を保存しました。次に送るメッセージから反映されます`);
}

export async function resetTemplate(key: TemplateKey) {
  await requireAdmin();
  await db.remove("templates", key);
  redirect(`/admin/settings/messages?flash=${encodeURIComponent(`「${templateDefs[key].title}」を初期の文面に戻しました`)}#${key}`);
}

export async function resetDemoAction() {
  await requireAdmin();
  if (!isDemo()) back("/admin/settings", "!デモ環境ではありません");
  resetDemo();
  back("/admin", "デモを最初の状態に戻しました");
}

/* ---------- あなたへのリマインド（LINE・カレンダー） ---------- */

/** 管理者のLINE連携を外して、新しい連携コードにする */
export async function adminLineUnlinkAction() {
  await requireAdmin();
  await updateAdminSettings({ lineUserId: undefined, lineLinkCode: newLinkCode() });
  back("/admin/settings#remind", "管理者のLINE連携を外しました（連携コードも新しくしました）");
}

/** 朝のお知らせを今すぐ送る（確認用） */
export async function adminDigestNowAction() {
  await requireAdmin();
  const r = await sendAdminDigest(jstDate(), true);
  back("/admin/settings#remind", r.sent ? "今日・明日の予定をあなたのLINEに送りました" : `!送りませんでした：${r.reason}`);
}

/** カレンダー用URLを作り直す（前のURLは使えなくなる） */
export async function adminCalendarResetAction() {
  await requireAdmin();
  await updateAdminSettings({ calendarToken: newToken() });
  back("/admin/settings#remind", "カレンダー用URLを新しくしました。Googleカレンダーに登録し直してください");
}

/* ---------- 自動処理を今すぐ実行 ---------- */

/** 全案件のインサイト提出のお願いを今すぐ送り、今月末の自動送信はお休みにする */
export async function insightRequestAllAction() {
  await requireAdmin();
  const result = await sendInsightRequests();
  await updateAdminSettings({ insightSkipMonth: jstDate().slice(0, 7) });
  back("/admin/settings#insight", `${summarize("インサイト提出のお願い", result)}\n今月末の自動送信はお休みにしました（来月からは通常どおり）`);
}

/** 今月末の自動送信を元どおり送るようにする */
export async function insightAutoResumeAction() {
  await requireAdmin();
  await updateAdminSettings({ insightSkipMonth: undefined });
  back("/admin/settings#insight", "今月末もインサイト提出のお願いを自動で送るように戻しました");
}

export async function runDailyNow() {
  await requireAdmin();
  const r = await runDaily();
  back("/admin/settings", [summarize("リマインド", r.reminders), summarize("インサイト依頼（月末のみ）", r.insights)].join("\n"));
}

/* ---------- 全体連絡 ---------- */

export async function broadcastAction(fd: FormData) {
  await requireAdmin();
  const audience = str(fd, "audience") === "restaurants" ? "restaurants" : "creators";
  const to = `/admin/broadcast${audience === "restaurants" ? "?to=restaurants" : ""}`;
  const title = str(fd, "title").slice(0, 60);
  const body = str(fd, "body").slice(0, 4000);
  const ids = fd.getAll("to").map(String).filter(Boolean);
  if (!title) back(to, "!件名を入力してください");
  if (!body) back(to, "!本文を入力してください");
  if (ids.length === 0) back(to, "!送る相手を選んでください");
  const picked = fd.getAll("image").map(String).filter(Boolean);
  const images = await saveBroadcastImages(picked);
  if (images.length < picked.length) back(to, "!画像を保存できませんでした。画像を選び直してもう一度お試しください（まだ送っていません）");
  const b = await sendBroadcast(audience, ids, title, body, images);
  back(`${to}${to.includes("?") ? "&" : "?"}sent=${b.id}`, summarize("全体連絡", b.results.map((r) => ({ name: r.name, result: { ok: r.ok, channel: r.channel, error: r.error } }))));
}

export async function deleteBroadcastAction(id: string) {
  await requireAdmin();
  await db.remove("broadcasts", id);
  back("/admin/broadcast", "全体連絡の記録を削除しました（送ったメッセージは取り消せません）");
}

/* ---------- LINEで受け取った画像 ---------- */

/** 受け取った画像を、選んだ投稿のインサイトとして追加する（AIで読み取り。本人への連絡はしない） */
export async function inboxToInsightAction(id: string, fd: FormData) {
  await requireAdmin();
  const item = await db.get("inbox", id);
  const a = await db.get("assignments", str(fd, "assignmentId"));
  if (!item || !a || a.creatorId !== item.creatorId) back("/admin/inbox", "!追加する投稿を選んでください");
  const data = await inboxData(id);
  if (!data) back("/admin/inbox", "!画像の保存期間が過ぎています");
  try {
    await saveShot(a, { via: "admin", mediaType: item.mediaType, data });
  } catch (e) {
    if (e instanceof ShotError) back("/admin/inbox", `!${e.message}`);
    throw e;
  }
  const c = await db.get("campaigns", a.campaignId);
  await db.update("inbox", id, (x) => ({ ...x, doneAt: nowIso(), doneNote: `インサイトに追加：${c?.title ?? ""}` }));
  const r = await analyzeAssignment(a.id, { notify: false });
  back(
    "/admin/inbox",
    r.status === "ok"
      ? `インサイトに追加して読み取りました${r.missing.length ? `（足りない項目 ${r.missing.length}件。本人への連絡は依頼の詳細から）` : "（そろっています）"}`
      : "インサイトに追加しました",
  );
}

export async function inboxDoneAction(id: string) {
  await requireAdmin();
  await db.update("inbox", id, (x) => ({ ...x, doneAt: nowIso(), doneNote: "確認済み" }));
  back("/admin/inbox", "確認済みにしました");
}

export async function inboxDeleteAction(id: string) {
  await requireAdmin();
  await deleteInbox(id);
  back("/admin/inbox", "画像を削除しました");
}

/* ---------- 投稿の確認 ---------- */

/** あなたが投稿を確認した（URLは任意） */
export async function markPostedAction(campaignId: string, assignmentId: string, fd: FormData) {
  await requireAdmin();
  const url = str(fd, "postUrl");
  if (url && !z.url().safeParse(url).success) back(`/admin/campaigns/${campaignId}`, "!URLの形式が正しくありません");
  await db.update("assignments", assignmentId, (x) => ({ ...x, postUrl: url || x.postUrl, postedAt: x.postedAt ?? nowIso() }));
  back(`/admin/campaigns/${campaignId}`, "投稿済みにしました");
}

/** 投稿日を過ぎて報告がない人を、まとめて投稿済みにする */
export async function markPostedBulkAction(campaignId: string) {
  await requireAdmin();
  const today = jstDate();
  const list = (await db.list("assignments")).filter(
    (a) => a.campaignId === campaignId && a.status === "accepted" && a.confirmedNotifiedAt && a.plannedPostDate && a.plannedPostDate < today && !isPosted(a),
  );
  for (const a of list) await db.update("assignments", a.id, (x) => ({ ...x, postedAt: x.postedAt ?? nowIso() }));
  back(`/admin/campaigns/${campaignId}`, `${list.length}名を投稿済みにしました`);
}
