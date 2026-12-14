import { NextResponse } from "next/server";
import { z } from "zod";
import { eventNames } from "@/lib/analytics-events";
import { supabaseAdmin } from "@/lib/server/supabase";

const schema = z.object({
  name: z.enum(eventNames),
  props: z.record(z.string(), z.union([z.string().max(200), z.number(), z.boolean(), z.null()])).optional(),
  path: z.string().max(300),
  sid: z.string().max(20),
  lang: z.string().max(10).optional(),
});

/**
 * 計測イベントの受け口。Supabase が設定されていれば analytics_events に保存する。
 * IP アドレスや User-Agent などの個人に結びつく情報は保存しない。
 */
export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new NextResponse(null, { status: 400 });
  const db = supabaseAdmin();
  if (db) {
    const e = parsed.data;
    await db.from("analytics_events").insert({ name: e.name, props: e.props ?? {}, path: e.path, session_id: e.sid, lang: e.lang ?? null });
  }
  return new NextResponse(null, { status: 204 });
}
