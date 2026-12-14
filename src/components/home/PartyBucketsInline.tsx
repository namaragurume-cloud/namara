import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { partyBuckets } from "@/lib/search";

/** 人数区分のチップ（ジャンル・特集ページから人数付きで検索する） */
export async function PartyBucketsInline({ query, locale }: { query: string; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home" });
  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-forest">{t("partyCallout")}</p>
      <ul className="flex flex-wrap gap-2">
        {partyBuckets.map((b) => (
          <li key={b.id}>
            <Link href={`/search?${query}${query ? "&" : ""}party=${b.party}`} className="inline-block rounded-full bg-forest px-4 py-2 text-sm font-bold text-white hover:bg-forest-800">
              {t(`partyBuckets.${b.id}`)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
