import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { getAllReviews, getRestaurants } from "@/lib/data";
import { partyBuckets, search } from "@/lib/search";
import { cn } from "@/lib/format";

function Dots({ n }: { n: number }) {
  const shown = Math.min(n, 12);
  return (
    <span className="flex flex-wrap gap-[3px]" aria-hidden>
      {Array.from({ length: shown }, (_, i) => (
        <span key={i} className="h-2 w-2 rounded-full bg-current" />
      ))}
      {n > 12 ? <span className="ml-0.5 text-[10px] font-bold leading-[8px]">+</span> : null}
    </span>
  );
}

export async function PartyBuckets({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home" });
  const all = getRestaurants();
  const reviews = getAllReviews();
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-5">
      {partyBuckets.map((b, i) => {
        const count = search(all, reviews, { party: b.party, sort: "match" }).length;
        return (
          <li key={b.id} className={cn(i === 4 && "col-span-2 md:col-span-1")}>
            <Link
              href={`/search?party=${b.party}`}
              className="group flex h-full flex-col justify-between gap-6 rounded-3xl border border-line bg-white p-5 transition-colors hover:border-forest hover:bg-forest hover:text-white"
            >
              <span className="text-forest group-hover:text-terra-50">
                <Dots n={b.max ?? 16} />
              </span>
              <span>
                <span className="block text-2xl font-extrabold tracking-tight md:text-[1.7rem]">{t(`partyBuckets.${b.id}`)}</span>
                <span className="mt-1 block text-[13px] text-ink-soft group-hover:text-white/75">{t(`bucketHint.${b.id}`)}</span>
                <span className="mt-3 flex items-center justify-between text-sm font-semibold text-forest group-hover:text-white">
                  {t("storesCount", { count })}
                  <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
