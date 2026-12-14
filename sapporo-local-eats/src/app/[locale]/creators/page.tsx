import { ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Avatar } from "@/components/home/CreatorPicks";
import { DemoBadge, Pill } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { getCreators, getCuisine } from "@/lib/data";
import { tx } from "@/lib/l10n";
import { alternates } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/creators">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "creator" });
  return { title: t("title"), description: t("lead"), alternates: alternates("/creators", locale) };
}

export default async function CreatorsPage({ params }: PageProps<"/[locale]/creators">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "creator" });
  const td = await getTranslations({ locale, namespace: "demo" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  return (
    <div className="container-page pt-6">
      <Breadcrumbs locale={locale} items={[{ label: t("title") }]} />
      <h1 className="mt-6 text-3xl font-bold tracking-tight md:text-4xl">{t("title")}</h1>
      <p className="mt-2 max-w-2xl text-ink-soft">{t("lead")}</p>
      <ul className="mt-10 grid gap-6 md:grid-cols-3">
        {getCreators().map((c) => (
          <li key={c.id}>
            <Link href={`/creators/${c.slug}`} className={`flex h-full flex-col rounded-3xl p-6 ring-1 transition-shadow hover:shadow-lift ${c.partner ? "bg-forest text-white ring-forest" : "bg-white ring-black/5"}`}>
              <div className="flex items-center gap-2">
                {c.partner ? (
                  <Pill className="bg-white/15 text-white">
                    <ShieldCheck size={12} aria-hidden /> {t("partner")}
                  </Pill>
                ) : null}
                {c.isDemo ? <DemoBadge label={td("creator")} /> : null}
              </div>
              <div className="mt-5 flex items-center gap-4">
                <Avatar creator={c} size={64} locale={locale} />
                <h2 className="text-xl font-bold">{tx(c.name, locale)}</h2>
              </div>
              <p className={`mt-4 line-clamp-4 text-sm leading-relaxed ${c.partner ? "text-white/80" : "text-ink-soft"}`}>{tx(c.bio, locale)}</p>
              <p className={`mt-auto pt-4 text-xs ${c.partner ? "text-white/70" : "text-ink-soft"}`}>
                {t("specialties")}: {c.specialties.map((id) => tx(getCuisine(id)!.name, locale)).join(" / ")}
              </p>
            </Link>
          </li>
        ))}
      </ul>
      <section className="mt-14 rounded-3xl bg-cream-200 p-6 md:p-8">
        <h2 className="text-xl font-bold">{t("joinTitle")}</h2>
        <p className="mt-1 text-ink-soft">{t("joinLead")}</p>
        <Link href="/contact?topic=creator" className={buttonClass("forest", "md", "mt-4")}>
          {tn("contact")}
        </Link>
      </section>
    </div>
  );
}
