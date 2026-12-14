import type { Locale } from "@/i18n/locales";
import { getCreators, getRecommendations } from "@/lib/data";
import { PartnerCard, VideoCard } from "./CreatorPicks";

export async function CreatorPicks({ locale }: { locale: Locale }) {
  const partner = getCreators().find((c) => c.partner);
  const recs = getRecommendations().slice(0, 4);
  return (
    <div className="no-scrollbar -mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0">
      {partner ? <PartnerCard creator={partner} locale={locale} /> : null}
      {recs.map((rec) => (
        <VideoCard key={rec.id} rec={rec} locale={locale} />
      ))}
    </div>
  );
}
