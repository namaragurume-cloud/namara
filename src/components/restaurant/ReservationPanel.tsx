"use client";

import { CalendarCheck, ExternalLink, Info, Mail, Phone, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics-client";
import type { ReservationLink } from "@/lib/types";

/** デモ店舗の場合に案内する、予約サービスのトップページ（実在するサービスの公式URL） */
const providerHome: Partial<Record<ReservationLink["type"], string>> = {
  tabelog: "https://tabelog.com/",
  hotpepper: "https://www.hotpepper.jp/",
  tablecheck: "https://www.tablecheck.com/",
};

function iconFor(type: ReservationLink["type"]) {
  if (type === "phone") return Phone;
  if (type === "inquiry") return Mail;
  return CalendarCheck;
}

export function ReservationPanel({ slug, links, isDemo }: { slug: string; links: ReservationLink[]; isDemo: boolean }) {
  const t = useTranslations("restaurant");
  const rt = useTranslations("reservationTypes");
  const [demoLink, setDemoLink] = useState<ReservationLink | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (demoLink && !d.open) d.showModal();
    if (!demoLink && d.open) d.close();
  }, [demoLink]);

  // 有効なURL・電話番号がある予約先だけを表示する（架空のリンクは作らない）
  const usable = links.filter((l) => l.demo || l.url || l.phone);

  if (usable.length === 0) {
    return (
      <div className="rounded-2xl bg-amber-50 p-4 text-[15px] text-ink">
        <p className="flex items-center gap-2 font-bold">
          <Info size={18} className="text-warn" aria-hidden /> {t("reserveNone")}
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{t("reserveNoneLead")}</p>
      </div>
    );
  }

  const provider = demoLink ? (demoLink.label ?? rt(demoLink.type)) : "";
  const home = demoLink ? providerHome[demoLink.type] : undefined;

  return (
    <>
      <ul className="space-y-2.5">
        {usable.map((l, i) => {
          const Icon = iconFor(l.type);
          const label = l.label ?? rt(l.type);
          const primary = i === 0;
          const cls = `flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-left text-[15px] font-bold transition-colors ${primary ? "bg-terra-600 text-white hover:bg-[#9e4f30]" : "bg-white ring-1 ring-ink/15 hover:ring-ink/40"}`;
          const inner = (
            <>
              <span className="flex items-center gap-2.5">
                <Icon size={18} aria-hidden /> {label}
              </span>
              {l.type === "phone" && l.phone ? <span className="text-sm font-semibold">{l.phone}</span> : <ExternalLink size={16} aria-label={t("external")} />}
            </>
          );
          if (l.demo || isDemo) {
            return (
              <li key={l.id}>
                <button
                  type="button"
                  className={cls}
                  onClick={() => {
                    track("reservation_click", { restaurant: slug, type: l.type, demo: true });
                    setDemoLink(l);
                  }}
                >
                  {inner}
                </button>
              </li>
            );
          }
          const href = l.type === "phone" && l.phone ? `tel:${l.phone.replace(/[^\d+]/g, "")}` : l.url!;
          return (
            <li key={l.id}>
              <a href={href} target={l.type === "phone" ? undefined : "_blank"} rel="noopener noreferrer nofollow" className={cls} onClick={() => track("reservation_click", { restaurant: slug, type: l.type, demo: false })}>
                {inner}
              </a>
            </li>
          );
        })}
      </ul>
      <dialog ref={dialogRef} onClose={() => setDemoLink(null)} className="m-auto w-[min(92vw,28rem)] rounded-3xl bg-white p-0 backdrop:bg-black/40">
        {demoLink ? (
          <div className="p-6">
            <div className="flex items-start justify-between gap-4">
              <h3 className="text-lg font-bold">{t("demoReserveTitle")}</h3>
              <button type="button" onClick={() => setDemoLink(null)} className="-m-2 flex h-10 w-10 items-center justify-center rounded-full hover:bg-ink/5" aria-label="Close">
                <X size={20} />
              </button>
            </div>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{demoLink.type === "phone" ? t("demoPhone") : t("demoReserveBody", { provider })}</p>
            {home ? (
              <a href={home} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-forest px-5 text-sm font-bold text-white hover:bg-forest-800">
                {t("demoReserveVisit", { provider })} <ExternalLink size={15} aria-hidden />
              </a>
            ) : null}
          </div>
        ) : null}
      </dialog>
    </>
  );
}

export function StickyReserveBar({ name, budget }: { name: string; budget: string }) {
  const t = useTranslations("restaurant");
  return (
    <div className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-4 py-3 backdrop-blur md:hidden" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold">{name}</p>
          <p className="text-xs text-ink-soft">{budget}</p>
        </div>
        <a href="#reserve" className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-terra-600 px-5 text-[15px] font-bold text-white">
          <CalendarCheck size={18} aria-hidden /> {t("reserveSticky")}
        </a>
      </div>
    </div>
  );
}
