"use client";

import { Flag, PenLine, Star } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import type { Locale } from "@/i18n/locales";
import { track } from "@/lib/analytics-client";
import { demoReports, demoReviews, demoReviewStatus, uid } from "@/lib/demo-store";
import { cn, formatDate } from "@/lib/format";
import type { Review } from "@/lib/types";
import { DemoBadge } from "@/components/ui/Badge";
import { Stars } from "@/components/ui/Stars";

const reasons = ["spam", "offensive", "false", "other"] as const;

function ReportButton({ review }: { review: Review }) {
  const t = useTranslations("reviews");
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [reason, setReason] = useState<(typeof reasons)[number]>("spam");

  async function submit() {
    track("review_report", { review: review.id, reason });
    try {
      await fetch("/api/reviews/report", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ reviewId: review.id, reason }) });
    } catch {
      /* 保存先が未接続でもデモ管理画面には記録する */
    }
    demoReports.update((list) => [{ id: uid(), reviewId: review.id, reason, at: new Date().toISOString(), status: "open" }, ...list]);
    setDone(true);
    setOpen(false);
  }

  if (done) return <span className="text-xs text-ink-soft">{t("reported")}</span>;
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((v) => !v)} className="inline-flex items-center gap-1 text-xs text-ink-soft hover:text-ink" aria-expanded={open}>
        <Flag size={12} aria-hidden /> {t("report")}
      </button>
      {open ? (
        <div className="absolute right-0 top-6 z-20 w-56 rounded-2xl bg-white p-3 shadow-lift ring-1 ring-black/10">
          <fieldset>
            <legend className="mb-1 text-xs font-bold">{t("reportReason")}</legend>
            {reasons.map((r) => (
              <label key={r} className="flex items-center gap-2 py-1 text-sm">
                <input type="radio" name={`reason-${review.id}`} checked={reason === r} onChange={() => setReason(r)} className="accent-[#214D3D]" />
                {t(`reportReasons.${r}`)}
              </label>
            ))}
          </fieldset>
          <button type="button" onClick={submit} className="mt-2 h-9 w-full rounded-full bg-ink text-xs font-bold text-white">
            {t("reportSubmit")}
          </button>
        </div>
      ) : null}
    </div>
  );
}

function ReviewForm({ restaurantId, slug }: { restaurantId: string; slug: string }) {
  const t = useTranslations("reviews");
  const locale = useLocale() as Locale;
  const [rating, setRating] = useState(0);
  const [state, setState] = useState<"idle" | "sending" | "demo" | "server" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      restaurantId,
      rating,
      comment: String(fd.get("comment") ?? "").trim(),
      nickname: String(fd.get("nickname") ?? "").trim(),
      partySize: Number(fd.get("partySize") ?? 1),
      lang: locale,
    };
    if (!rating || !payload.comment || !payload.nickname) return;
    setState("sending");
    track("review_submit", { restaurant: slug, rating });
    try {
      const res = await fetch("/api/reviews", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      if (res.ok) return setState("server");
      const data = (await res.json().catch(() => ({}))) as { configured?: boolean };
      if (res.status === 503 && data.configured === false) {
        // 保存先が未接続：サーバーには送らず、このブラウザのデモ管理画面にだけ追加する
        demoReviews.update((list) => [
          { id: `local-${uid()}`, restaurantId, rating: rating as Review["rating"], comment: payload.comment, lang: locale, date: new Date().toISOString().slice(0, 10), partySize: payload.partySize, nickname: payload.nickname, status: "pending", isDemo: true },
          ...list,
        ]);
        return setState("demo");
      }
      setState("error");
    } catch {
      setState("error");
    }
  }

  if (state === "demo" || state === "server") {
    return <p className="rounded-2xl bg-forest-50 p-4 text-sm leading-relaxed text-forest">{state === "demo" ? t("submittedDemo") : t("submittedServer")}</p>;
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl bg-white p-5 ring-1 ring-black/5">
      <fieldset>
        <legend className="text-sm font-semibold">{t("rating")}</legend>
        <div className="mt-1 flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n}`} aria-pressed={rating === n} className="p-0.5">
              <Star size={28} className={n <= rating ? "text-terra" : "text-cream-300"} fill="currentColor" strokeWidth={0} />
            </button>
          ))}
        </div>
      </fieldset>
      <label className="block">
        <span className="text-sm font-semibold">{t("comment")}</span>
        <textarea name="comment" required maxLength={200} rows={3} className="mt-1 w-full rounded-xl border border-line px-3 py-2 text-[15px]" />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-semibold">{t("nickname")}</span>
          <input name="nickname" required maxLength={30} className="mt-1 h-11 w-full rounded-xl border border-line px-3 text-[15px]" />
        </label>
        <label className="block">
          <span className="text-sm font-semibold">{t("partySize")}</span>
          <input name="partySize" type="number" min={1} max={200} defaultValue={4} className="mt-1 h-11 w-full rounded-xl border border-line px-3 text-[15px]" />
        </label>
      </div>
      <p className="text-xs text-ink-soft">{t("moderation")}</p>
      {state === "error" ? <p className="text-sm text-red-700">{t("error")}</p> : null}
      <button type="submit" disabled={!rating || state === "sending"} className="h-11 rounded-full bg-forest px-6 text-sm font-bold text-white disabled:opacity-50">
        {t("submit")}
      </button>
    </form>
  );
}

export function Reviews({ restaurantId, slug, reviews }: { restaurantId: string; slug: string; reviews: Review[] }) {
  const t = useTranslations("reviews");
  const d = useTranslations("demo");
  const locale = useLocale() as Locale;
  const local = demoReviews.useValue();
  const overrides = demoReviewStatus.useValue();
  const [showAll, setShowAll] = useState(false);
  const [writing, setWriting] = useState(false);

  const visible = useMemo(() => {
    const sample = reviews.filter((r) => (overrides[r.id] ?? r.status) === "approved");
    const mine = local.filter((r) => r.restaurantId === restaurantId && (overrides[r.id] ?? r.status) === "approved").map((r) => ({ ...r, local: true }));
    return [...mine, ...sample].sort((a, b) => b.date.localeCompare(a.date));
  }, [reviews, overrides, local, restaurantId]);

  const avg = visible.length ? visible.reduce((s, r) => s + r.rating, 0) / visible.length : 0;
  const list = showAll ? visible : visible.slice(0, 4);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <p className="text-4xl font-extrabold tracking-tight">{visible.length ? avg.toFixed(1) : "–"}</p>
          <div>
            <Stars value={avg} size={18} />
            <p className="mt-1 text-sm text-ink-soft">{t("count", { count: visible.length })}</p>
          </div>
        </div>
        <button type="button" onClick={() => setWriting((v) => !v)} className="inline-flex h-10 items-center gap-2 rounded-full border border-ink/15 bg-white px-4 text-sm font-semibold hover:border-ink/40" aria-expanded={writing}>
          <PenLine size={16} aria-hidden /> {t("write")}
        </button>
      </div>
      {writing ? (
        <div className="mt-5">
          <ReviewForm restaurantId={restaurantId} slug={slug} />
        </div>
      ) : null}
      {visible.length === 0 ? <p className="mt-6 text-sm text-ink-soft">{t("none")}</p> : null}
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {list.map((r) => (
          <li key={r.id} className="py-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Stars value={r.rating} />
                <span className="font-semibold">{r.nickname}</span>
                <span className="text-ink-soft">· {t("party", { count: r.partySize })}</span>
                <span className="text-ink-soft">· {formatDate(r.date, locale)}</span>
                {"local" in r ? <span className="text-xs text-forest">{t("localDemo")}</span> : r.isDemo ? <DemoBadge label={d("review")} /> : null}
              </div>
              <ReportButton review={r} />
            </div>
            <p lang={r.lang} className={cn("mt-2 text-[15px] leading-relaxed")}>
              {r.comment}
            </p>
          </li>
        ))}
      </ul>
      {visible.length > 4 && !showAll ? (
        <button type="button" onClick={() => setShowAll(true)} className="mt-4 text-sm font-semibold text-forest underline underline-offset-4">
          {t("showMore", { count: visible.length })}
        </button>
      ) : null}
      <p className="mt-3 text-xs text-ink-soft">{t("translateNote")}</p>
    </div>
  );
}
