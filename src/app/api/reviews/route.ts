import { NextResponse } from "next/server";
import { z } from "zod";
import { locales } from "@/i18n/locales";
import { getRestaurantById } from "@/lib/data";
import { supabaseAdmin } from "@/lib/server/supabase";

const schema = z.object({
  restaurantId: z.string().max(40),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(1).max(200),
  nickname: z.string().trim().min(1).max(30),
  partySize: z.number().int().min(1).max(500),
  lang: z.enum(locales),
});

/** 口コミ投稿。承認待ち（pending）で保存し、管理者の承認後に公開する */
export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !getRestaurantById(parsed.data.restaurantId)) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  const db = supabaseAdmin();
  if (!db) return NextResponse.json({ ok: false, configured: false }, { status: 503 });
  const d = parsed.data;
  const { error } = await db.from("reviews").insert({ restaurant_id: d.restaurantId, rating: d.rating, comment: d.comment, nickname: d.nickname, party_size: d.partySize, lang: d.lang, status: "pending" });
  if (error) return NextResponse.json({ ok: false }, { status: 502 });
  return NextResponse.json({ ok: true });
}
