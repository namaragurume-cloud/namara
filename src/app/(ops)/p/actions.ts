"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/ops/db";
import { answerShopCheck, findCampaignByShareToken } from "@/lib/ops/service";
import { revokeVideoApproval, shopDecide, VideoError } from "@/lib/ops/video";

/** 飲食店が動画を確認（OK／修正） */
export async function shopVideoDecision(shareToken: string, assignmentId: string, versionId: string, fd: FormData) {
  const ok = fd.get("decision") === "ok";
  const go = (flash: string): never => redirect(`/p/${shareToken}?flash=${encodeURIComponent(flash)}#video`);
  const c = await findCampaignByShareToken(shareToken);
  const a = c ? await db.get("assignments", assignmentId) : null;
  if (!c || !a || a.campaignId !== c.id) go("!この動画は確認できません");
  const comment = String(fd.get("comment") ?? "").trim().slice(0, 1000) || undefined;
  const name = String(fd.get("name") ?? "").trim().slice(0, 40) || undefined;
  if (!ok && !comment) go("!修正してほしい内容をご記入ください");
  // 修正内容を書いたのに「OK」を押した：取り違えを防ぐ
  if (ok && comment) go("!修正の内容が書かれています。修正をお願いする場合は「修正をお願いする」を、OKの場合は修正欄を空にしてから「この動画でOK」を押してください");
  try {
    await shopDecide(assignmentId, versionId, ok, comment, "shop", name);
  } catch (e) {
    if (e instanceof VideoError) go(`!${e.message}`);
    throw e;
  }
  go(ok ? "ありがとうございます！発信者に「OK」をお伝えしました。" : "ありがとうございます。発信者に修正内容をお伝えしました。修正版が届いたら、またこちらに表示されます。");
}

/** 飲食店が、一度OKにした動画を取り消す（再撮影などで出し直してもらう） */
export async function shopVideoRevoke(shareToken: string, assignmentId: string, fd: FormData) {
  const go = (flash: string): never => redirect(`/p/${shareToken}?flash=${encodeURIComponent(flash)}#video`);
  const c = await findCampaignByShareToken(shareToken);
  const a = c ? await db.get("assignments", assignmentId) : null;
  if (!c || !a || a.campaignId !== c.id) go("!この動画は操作できません");
  const reason = String(fd.get("reason") ?? "").trim().slice(0, 1000) || undefined;
  const name = String(fd.get("name") ?? "").trim().slice(0, 40) || undefined;
  try {
    await revokeVideoApproval(assignmentId, reason, "shop", name);
  } catch (e) {
    if (e instanceof VideoError) go(`!${e.message}`);
    throw e;
  }
  go("OKを取り消しました。発信者にもう一度提出をお願いしました。新しい動画が届いたら、またこちらに表示されます。");
}

/** 飲食店が撮影日程を確認（OK／変更をお願いしたい） */
export async function shopScheduleCheck(shareToken: string, fd: FormData) {
  const go = (flash: string): never => redirect(`/p/${shareToken}?flash=${encodeURIComponent(flash)}#check`);
  const c = await findCampaignByShareToken(shareToken);
  if (!c || !c.shopCheck) return go("!確認をお願いしている日程はありません");
  const ok = fd.get("decision") === "ok";
  const comment = String(fd.get("comment") ?? "").trim().slice(0, 1000) || undefined;
  const name = String(fd.get("name") ?? "").trim().slice(0, 40) || undefined;
  if (!ok && !comment) go("!変更してほしい内容（ご希望の日時など）をご記入ください");
  await answerShopCheck(c.id, ok, comment, name);
  go(ok ? "ありがとうございます！この日程で発信者に連絡いたします。" : "ありがとうございます。いただいた内容で調整し、あらためてご連絡いたします。");
}
