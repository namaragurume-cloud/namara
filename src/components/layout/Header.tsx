"use client";

import { Heart, Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Suspense, useEffect, useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { useFavorites } from "@/lib/favorites";
import { cn } from "@/lib/format";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";

const mainNav = [
  { href: "/search", key: "search" },
  { href: "/areas", key: "areas" },
  { href: "/features", key: "features" },
  { href: "/creators", key: "creators" },
] as const;

function FavoritesLink() {
  const t = useTranslations("nav");
  const favs = useFavorites();
  return (
    <Link href="/favorites" className="relative inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-ink hover:bg-ink/5" aria-label={`${t("favorites")} (${favs.length})`}>
      <Heart size={18} aria-hidden />
      <span className="hidden lg:inline">{t("favorites")}</span>
      {favs.length > 0 ? (
        <span className="absolute right-0.5 top-0.5 min-w-[18px] rounded-full bg-terra px-1 text-center text-[10px] font-bold leading-[18px] text-white lg:static lg:ml-0.5">{favs.length}</span>
      ) : null}
    </Link>
  );
}

export function Header() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-cream/90 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="shrink-0" aria-label="SAPPORO LOCAL EATS" onClick={() => setOpen(false)}>
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn("rounded-full px-3.5 py-2 text-[15px] font-medium transition-colors hover:bg-ink/5", isActive(item.href) ? "text-forest underline decoration-terra decoration-2 underline-offset-[10px]" : "text-ink")}
                >
                  {t(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-0.5">
          <Suspense fallback={<span className="h-10 w-10" />}>
            <LanguageSwitcher compact />
          </Suspense>
          <FavoritesLink />
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-ink/5 md:hidden"
            aria-label={open ? t("close") : t("menu")}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {open ? (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-cream md:hidden">
          <nav aria-label="Mobile" className="container-page py-6">
            <ul className="divide-y divide-line border-y border-line">
              {[...mainNav, { href: "/cuisines", key: "cuisines" as const }, { href: "/favorites", key: "favorites" as const }].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} onClick={() => setOpen(false)} className="flex items-center justify-between py-4 text-lg font-semibold">
                    {t(item.key)}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-6 space-y-3 text-[15px] text-ink-soft">
              {(["about", "forPartners", "forRestaurants", "faq", "contact"] as const).map((key) => (
                <li key={key}>
                  <Link href={`/${key === "forPartners" ? "for-partners" : key === "forRestaurants" ? "for-restaurants" : key}`} onClick={() => setOpen(false)} className="hover:text-ink">
                    {t(key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
