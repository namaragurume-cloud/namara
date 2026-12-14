"use client";

import { useTranslations } from "next-intl";
import { buttonClass } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("common");
  return (
    <div className="container-page py-24 text-center">
      <h1 className="text-2xl font-bold">{t("error")}</h1>
      <button type="button" onClick={reset} className={buttonClass("primary", "md", "mt-6")}>{t("retry")}</button>
    </div>
  );
}
