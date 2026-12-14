"use client";

/**
 * デモ用のブラウザ内データ（口コミ投稿・通報・お問い合わせ・管理画面での編集）。
 * サーバーや実データには一切書き込まない。プレゼン時に「投稿 → 管理画面で承認 → 公開」の流れを確認するためのもの。
 */
import type { Review } from "./types";
import { createLocalStore } from "./local-store";

export type DemoReport = { id: string; reviewId: string; reason: string; at: string; status: "open" | "resolved" };
export type DemoInquiry = {
  id: string;
  kind: "listing" | "partner" | "contact";
  at: string;
  fields: Record<string, string>;
  status: "new" | "in_progress" | "done";
};

export const demoReviews = createLocalStore<Review[]>("sle:demo:reviews:v1", []);
/** 管理画面で変更したサンプル口コミの状態（id → status） */
export const demoReviewStatus = createLocalStore<Record<string, Review["status"]>>("sle:demo:review-status:v1", {});
export const demoReports = createLocalStore<DemoReport[]>("sle:demo:reports:v1", []);
export const demoInquiries = createLocalStore<DemoInquiry[]>("sle:demo:inquiries:v1", []);

export const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
