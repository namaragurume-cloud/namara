import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/server/supabase";

const schema = z.object({ reviewId: z.string().max(60), reason: z.enum(["spam", "offensive", "false", "other"]) });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });
  const db = supabaseAdmin();
  if (!db) return NextResponse.json({ ok: false, configured: false }, { status: 503 });
  const { error } = await db.from("review_reports").insert({ review_id: parsed.data.reviewId, reason: parsed.data.reason });
  return NextResponse.json({ ok: !error }, { status: error ? 502 : 200 });
}
