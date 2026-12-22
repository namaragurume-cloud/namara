import "server-only";
import { integrations } from "./config";

/** Resend でメール通知を送る。送信に成功した場合のみ true */
export async function sendMail({ subject, text, replyTo }: { subject: string; text: string; replyTo?: string }): Promise<boolean> {
  if (!integrations.mail()) return false;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SLE_RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.SLE_MAIL_FROM,
      to: process.env.SLE_MAIL_TO!.split(",").map((s) => s.trim()),
      subject,
      text,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  });
  return res.ok;
}
