import { FlaskConical } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";

export async function DemoBanner({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "demo" });
  return (
    <div className="bg-forest text-white">
      <div className="container-page flex items-center gap-2 py-2 text-xs leading-snug md:text-[13px]">
        <FlaskConical size={14} className="shrink-0 text-terra-50" aria-hidden />
        <p>
          {t("banner")}{" "}
          <Link href="/faq#demo" className="font-semibold underline underline-offset-2">
            {t("bannerMore")}
          </Link>
        </p>
      </div>
    </div>
  );
}
