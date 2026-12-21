import "server-only";
import { addDays, fmtDate } from "./dates";
import { db } from "./db";
import { isDemo } from "./demo-flag";
import { isLineConfigured, linePush } from "./line";
import { locationOf } from "./locations";
import { isPosted } from "./posted";
import { findSlot } from "./slots";
import type { AdminSettings, Assignment, Campaign, Creator, Restaurant, Slot } from "./types";
import { newLinkCode, newToken, nowIso, shortId } from "./util";

/** 管理者向けの設定（なければ作る） */
export async function adminSettings(): Promise<AdminSettings> {
  const cur = await db.get("admin", "main");
  if (cur) return cur;
  const s: AdminSettings = { id: "main", lineLinkCode: newLinkCode(), calendarToken: newToken() };
  await db.put("admin", s);
  return s;
}

export async function updateAdminSettings(patch: Partial<Omit<AdminSettings, "id">>): Promise<void> {
  const cur = await adminSettings();
  await db.put("admin", { ...cur, ...patch });
}

export type Plan = { a: Assignment; c: Campaign; creator: Creator; r: Restaurant | null; slot?: Slot };

/** 確定済みの撮影・投稿の予定（終了した案件・外した人は除く） */
export async function confirmedPlans(): Promise<Plan[]> {
  const [assignments, campaigns, creators, restaurants] = await Promise.all([db.list("assignments"), db.list("campaigns"), db.list("creators"), db.list("restaurants")]);
  const cm = new Map(campaigns.map((c) => [c.id, c]));
  const crm = new Map(creators.map((c) => [c.id, c]));
  const rm = new Map(restaurants.map((r) => [r.id, r]));
  const out: Plan[] = [];
  for (const a of assignments) {
    const c = cm.get(a.campaignId);
    const creator = crm.get(a.creatorId);
    if (!c || !creator || c.reportSentAt || a.status !== "accepted" || a.withdrawnAt || !a.confirmedNotifiedAt) continue;
    out.push({ a, c, creator, r: rm.get(c.restaurantId) ?? null, slot: findSlot(c, a.confirmedSlotId) });
  }
  return out;
}

/** 「カフェことり 花川店」 */
export const placeOf = (p: Plan) => {
  const loc = (p.c.locations?.length ?? 0) >= 2 ? locationOf(p.c, p.a)?.name : undefined;
  return `${p.r?.name ?? p.c.title}${loc ? ` ${loc}` : ""}`;
};

/** 管理者への朝のお知らせの本文（予定がなければ null） */
export function digestText(plans: Plan[], today: string): string | null {
  const tomorrow = addDays(today, 1);
  const shoots = (day: string) =>
    plans
      .filter((p) => p.slot?.date === day)
      .sort((x, y) => `${x.slot!.start}${placeOf(x)}`.localeCompare(`${y.slot!.start}${placeOf(y)}`))
      .map((p) => `・${p.slot!.start}〜 ${placeOf(p)}：${p.creator.name}さん${(p.a.partySize ?? 1) > 1 ? `（${p.a.partySize}名）` : ""}`);
  const posts = (day: string) => plans.filter((p) => p.a.plannedPostDate === day && !isPosted(p.a)).map((p) => `・${placeOf(p)}：${p.creator.name}さん`);
  // 投稿予定日を過ぎても投稿の報告がない人
  const late = plans.filter((p) => p.a.plannedPostDate && p.a.plannedPostDate < today && !isPosted(p.a)).map((p) => `・${placeOf(p)}：${p.creator.name}さん（${fmtDate(p.a.plannedPostDate!)}予定）`);
  const sections = [
    [`■ 今日（${fmtDate(today)}）の撮影`, shoots(today)],
    [`■ 今日の投稿予定`, posts(today)],
    [`■ 明日（${fmtDate(tomorrow)}）の撮影`, shoots(tomorrow)],
    [`■ 明日の投稿予定`, posts(tomorrow)],
    [`■ 投稿予定日を過ぎて、投稿の報告がない人`, late],
  ] as const;
  const body = sections.filter(([, list]) => list.length).map(([h, list]) => [h, ...list].join("\n"));
  if (body.length === 0) return null;
  return [`おはようございます。今日・明日の予定です。`, ...body].join("\n\n");
}

/** 管理者のLINEに朝のお知らせを送る（連携していない・予定がない・送信済みなら送らない） */
export async function sendAdminDigest(today: string, force = false): Promise<{ sent: boolean; reason?: string }> {
  const s = await adminSettings();
  if (!s.lineUserId) return { sent: false, reason: "管理者のLINEが未連携です" };
  if (!force && s.digestSentOn === today) return { sent: false, reason: "今日はもう送りました" };
  const text = digestText(await confirmedPlans(), today);
  if (!text) return { sent: false, reason: "今日・明日の予定はありません" };
  if (!isDemo()) {
    if (!isLineConfigured()) return { sent: false, reason: "公式LINEが未設定です" };
    await linePush(s.lineUserId, text);
  }
  const purpose = `${isDemo() ? "［デモ・実際には未送信］" : ""}あなたへの朝のお知らせ`;
  await db.put("messages", { id: `${Date.now().toString(36)}-${shortId()}`, toKind: "admin", toId: "main", toName: "あなた（管理者）", channel: "line", ok: true, purpose, text, createdAt: nowIso() });
  await updateAdminSettings({ digestSentOn: today });
  return { sent: true };
}
