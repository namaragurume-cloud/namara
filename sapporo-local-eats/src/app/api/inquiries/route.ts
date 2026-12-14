import { NextResponse } from "next/server";
import { inquirySchema, inquirySubjects } from "@/lib/inquiry";
import { formsConfigured } from "@/lib/server/config";
import { sendMail } from "@/lib/server/mail";
import { supabaseAdmin } from "@/lib/server/supabase";

/**
 * お問い合わせ・掲載希望の受付。
 * 送信先（メール or Supabase）が未設定の場合は 503 を返し、成功を偽装しない。
 */
export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = inquirySchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  const data = parsed.data;
  if (data.hp) return NextResponse.json({ ok: true }); // ボットは黙って破棄
  if (!formsConfigured()) return NextResponse.json({ ok: false, configured: false }, { status: 503 });

  let delivered = false;
  const db = supabaseAdmin();
  if (db) {
    const { error } = await db.from("inquiries").insert({
      kind: data.kind,
      company_name: data.companyName ?? data.organization ?? null,
      store_name: data.storeName ?? null,
      contact_name: data.contactName,
      email: data.email,
      phone: data.phone ?? null,
      payload: data,
      status: "new",
    });
    delivered = !error;
  }
  const lines = Object.entries(data)
    .filter(([k, v]) => v !== undefined && v !== "" && !["hp", "consent"].includes(k))
    .map(([k, v]) => `${k}: ${v}`);
  const mailed = await sendMail({ subject: inquirySubjects[data.kind], text: lines.join("\n"), replyTo: data.email }).catch(() => false);
  delivered = delivered || mailed;
  if (!delivered) return NextResponse.json({ ok: false, error: "delivery_failed" }, { status: 502 });
  return NextResponse.json({ ok: true });
}
