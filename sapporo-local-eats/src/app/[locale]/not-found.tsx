import { getTranslations } from "next-intl/server";
import { buttonClass } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("common");
  return (
    <div className="container-page py-24 text-center">
      <p className="font-mono text-sm text-terra-600">404</p>
      <h1 className="mt-2 text-3xl font-bold">{t("notFound")}</h1>
      <p className="mt-3 text-ink-soft">{t("notFoundLead")}</p>
      <Link href="/" className={buttonClass("primary", "lg", "mt-8")}>{t("goHome")}</Link>
    </div>
  );
}
