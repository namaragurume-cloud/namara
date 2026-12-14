import { Play, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { getCreatorById, getRestaurantById } from "@/lib/data";
import { tx } from "@/lib/l10n";
import type { Creator, Recommendation } from "@/lib/types";
import { Media } from "@/components/media/Media";
import { DemoBadge, Pill } from "@/components/ui/Badge";

export function Avatar({ creator, size = 40, locale }: { creator: Creator; size?: number; locale: Locale }) {
  const name = tx(creator.name, locale);
  if (creator.avatar) {
    return <Image src={creator.avatar} alt={name} width={size} height={size} className="shrink-0 rounded-full object-cover ring-2 ring-white" />;
  }
  return (
    <span className="flex shrink-0 items-center justify-center rounded-full bg-terra-50 font-bold text-terra-600 ring-2 ring-white" style={{ width: size, height: size, fontSize: size * 0.4 }} aria-hidden>
      {name.slice(0, 1)}
    </span>
  );
}

/** 縦型ショート動画カード。掲載許諾の取得前は動画を再生せず「準備中」と表示する */
export async function VideoCard({ rec, locale }: { rec: Recommendation; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "restaurant" });
  const d = await getTranslations({ locale, namespace: "demo" });
  const creator = getCreatorById(rec.creatorId);
  const r = getRestaurantById(rec.restaurantId);
  if (!creator || !r) return null;
  return (
    <article className="group relative flex aspect-[9/16] w-[13.5rem] shrink-0 snap-start flex-col overflow-hidden rounded-3xl bg-ink text-white shadow-soft md:w-auto">
      {rec.video.src && rec.video.permission === "granted" ? (
        <video src={rec.video.src} className="absolute inset-0 h-full w-full object-cover" muted playsInline controls preload="none" />
      ) : (
        <div className="absolute inset-0"><Media image={rec.video.poster} locale={locale} className="h-full w-full" /></div>
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/80" />
      <div className="relative flex items-center gap-1.5 p-3">
        {rec.isDemo ? <DemoBadge label={d("creator")} /> : null}
        {rec.sponsored ? <Pill tone="terra" className="!py-0.5 text-[10px]">{t("sponsored")}</Pill> : null}
      </div>
      {rec.video.permission !== "granted" ? (
        <div className="relative mx-auto mt-auto flex flex-col items-center gap-2 px-4 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 backdrop-blur">
            <Play size={20} fill="currentColor" aria-hidden />
          </span>
          <span className="text-[11px] leading-snug text-white/85">{t("videoPending")}</span>
        </div>
      ) : null}
      <div className="relative mt-auto space-y-2 p-4">
        <div className="flex items-center gap-2">
          <Avatar creator={creator} size={28} locale={locale} />
          <span className="truncate text-xs font-semibold">{tx(creator.name, locale)}</span>
        </div>
        <p className="line-clamp-3 text-[13px] leading-snug text-white/90">{tx(rec.comment, locale)}</p>
        <Link href={`/restaurants/${r.slug}`} className="block truncate rounded-full bg-white px-3 py-2 text-center text-xs font-bold text-forest hover:bg-cream">
          {tx(r.name, locale)} →
        </Link>
      </div>
    </article>
  );
}

export async function PartnerCard({ creator, locale }: { creator: Creator; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "creator" });
  return (
    <Link href={`/creators/${creator.slug}`} className="flex aspect-[9/16] w-[13.5rem] shrink-0 snap-start flex-col justify-between rounded-3xl bg-forest p-5 text-white md:w-auto">
      <div>
        <Pill tone="neutral" className="bg-white/15 text-white">
          <ShieldCheck size={12} aria-hidden /> {t("partner")}
        </Pill>
      </div>
      <div>
        <Avatar creator={creator} size={64} locale={locale} />
        <p className="mt-3 text-xl font-bold">{tx(creator.name, locale)}</p>
        <p className="mt-2 line-clamp-5 text-[13px] leading-relaxed text-white/80">{tx(creator.bio, locale)}</p>
        <p className="mt-4 text-sm font-semibold text-terra-50 underline underline-offset-4">{creator.sns[0]?.handle ?? ""}</p>
      </div>
    </Link>
  );
}
