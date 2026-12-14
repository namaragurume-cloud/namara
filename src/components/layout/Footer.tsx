import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { getAreas, getCuisines } from "@/lib/data";
import { tx } from "@/lib/l10n";
import { Logo } from "./Logo";

export async function Footer({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "footer" });
  const nav = await getTranslations({ locale, namespace: "nav" });
  const areas = getAreas().slice(0, 6);
  const cuisines = getCuisines().slice(0, 6);
  return (
    <footer className="mt-24 bg-forest-900 text-white/80">
      <div className="container-page grid gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo inverted />
          <p className="mt-4 text-[15px] font-medium text-white">Eat Local. Enjoy Together.</p>
          {locale !== "en" ? <p className="mt-1 text-sm">{t("tagline")}</p> : null}
          <p className="mt-6 text-xs leading-relaxed text-white/55">{t("disclaimer")}</p>
        </div>
        <div className="md:col-span-2">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/50">{nav("areas")}</h2>
          <ul className="space-y-2 text-sm">
            {areas.map((a) => (
              <li key={a.id}>
                <Link href={`/areas/${a.slug}`} className="hover:text-white">
                  {tx(a.name, locale)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-2">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/50">{nav("cuisines")}</h2>
          <ul className="space-y-2 text-sm">
            {cuisines.map((c) => (
              <li key={c.id}>
                <Link href={`/cuisines/${c.slug}`} className="hover:text-white">
                  {tx(c.name, locale)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-2">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/50">{t("forBusiness")}</h2>
          <ul className="space-y-2 text-sm">
            <li><Link href="/about" className="hover:text-white">{nav("about")}</Link></li>
            <li><Link href="/for-partners" className="hover:text-white">{nav("forPartners")}</Link></li>
            <li><Link href="/for-restaurants" className="hover:text-white">{nav("forRestaurants")}</Link></li>
            <li><Link href="/contact" className="hover:text-white">{nav("contact")}</Link></li>
          </ul>
        </div>
        <div className="md:col-span-2">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/50">{t("info")}</h2>
          <ul className="space-y-2 text-sm">
            <li><Link href="/faq" className="hover:text-white">{nav("faq")}</Link></li>
            <li><Link href="/company" className="hover:text-white">{nav("company")}</Link></li>
            <li><Link href="/privacy" className="hover:text-white">{nav("privacy")}</Link></li>
            <li><Link href="/terms" className="hover:text-white">{nav("terms")}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-white/50 md:flex-row md:items-center md:justify-between">
          <p>{t("operator")} ／ {t("partner")}</p>
          <p>© {new Date().getFullYear()} SAPPORO LOCAL EATS</p>
        </div>
      </div>
    </footer>
  );
}
