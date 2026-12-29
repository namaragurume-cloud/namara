import { timingSafeEqual } from "node:crypto";
import { adminSettings, confirmedPlans, placeOf } from "@/lib/ops/admin-notify";
import { addDays, jstDate } from "@/lib/ops/dates";
import { addressFor } from "@/lib/ops/locations";
import { isPosted } from "@/lib/ops/posted";
import { absoluteUrl } from "@/lib/utils";

/**
 * 管理者用のカレンダー（iCal形式）。Googleカレンダーの「URLで追加」に登録すると、
 * 確定した撮影日（時間つき）と投稿予定日（終日）が予定として並びます。
 * URLの鍵（設定画面で作り直せます）を知っている人だけが見られます。
 */
export const dynamic = "force-dynamic";

const same = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/** 日本時間の日付・時刻 → UTC（20261224T050000Z） */
function utc(date: string, time: string): string {
  // 24:00 などの「日をまたぐ時刻」も扱えるように、0時からの分で計算する
  const [h, m] = time.split(":").map(Number);
  const d = new Date(new Date(`${date}T00:00:00+09:00`).getTime() + ((h || 0) * 60 + (m || 0)) * 60_000);
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}
const ymd = (date: string) => date.replace(/-/g, "");
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
/** 1行を短く折り返す（日本語が多いので文字数で） */
const fold = (line: string) => {
  const chars = [...line];
  const out: string[] = [];
  for (let i = 0; i < chars.length; i += 60) out.push((i ? " " : "") + chars.slice(i, i + 60).join(""));
  return out.join("\r\n");
};

export async function GET(_req: Request, ctx: { params: Promise<{ file: string }> }) {
  const { file } = await ctx.params;
  const token = file.replace(/\.ics$/, "");
  const s = await adminSettings();
  if (!token || !same(token, s.calendarToken)) return new Response("Not found", { status: 404 });

  const since = addDays(jstDate(), -60);
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//MIRATSUMU//casting//JA", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:MIRATSUMU 撮影・投稿", "X-WR-TIMEZONE:Asia/Tokyo"];
  for (const p of await confirmedPlans()) {
    const link = absoluteUrl(`/admin/assignments/${p.a.id}`);
    const place = placeOf(p);
    if (p.slot && p.slot.date >= since) {
      const addr = addressFor(p.r, p.c, p.a);
      lines.push(
        "BEGIN:VEVENT",
        `UID:shoot-${p.a.id}@miratsumu`,
        `DTSTAMP:${stamp}`,
        `DTSTART:${utc(p.slot.date, p.slot.start)}`,
        `DTEND:${utc(p.slot.date, p.slot.end || p.slot.start)}`,
        `SUMMARY:${esc(`📷 撮影 ${p.creator.name}｜${place}`)}`,
        ...(addr ? [`LOCATION:${esc(addr)}`] : []),
        `DESCRIPTION:${esc(`${p.c.title}\n来店 ${p.a.partySize ?? 1}名${p.a.partyNote ? `・${p.a.partyNote}` : ""}\n${link}`)}`,
        "END:VEVENT",
      );
    }
    const post = p.a.plannedPostDate;
    if (post && post >= since) {
      lines.push(
        "BEGIN:VEVENT",
        `UID:post-${p.a.id}@miratsumu`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${ymd(post)}`,
        `DTEND;VALUE=DATE:${ymd(addDays(post, 1))}`,
        `SUMMARY:${esc(`📱 投稿${isPosted(p.a) ? "済み" : "予定"} ${p.creator.name}｜${place}`)}`,
        `DESCRIPTION:${esc(`${p.c.title}\n${link}`)}`,
        "TRANSP:TRANSPARENT",
        "END:VEVENT",
      );
    }
  }
  lines.push("END:VCALENDAR");
  return new Response(lines.map(fold).join("\r\n") + "\r\n", {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}
