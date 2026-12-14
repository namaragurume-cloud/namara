"use client";

import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { isFavorite, toggleFavorite, useFavorites } from "@/lib/favorites";
import { cn } from "@/lib/format";

export function FavoriteButton({ slug, className, withLabel }: { slug: string; className?: string; withLabel?: boolean }) {
  const t = useTranslations("favorites");
  const list = useFavorites();
  const active = isFavorite(list, slug);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(slug);
      }}
      aria-pressed={active}
      aria-label={active ? t("remove") : t("add")}
      title={active ? t("remove") : t("add")}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-full transition-colors",
        withLabel ? "h-10 border border-ink/15 bg-white px-4 text-sm font-semibold hover:border-ink/40" : "h-9 w-9 bg-white/95 shadow-sm hover:bg-white",
        className,
      )}
    >
      <Heart size={18} className={active ? "text-terra" : "text-ink"} fill={active ? "currentColor" : "none"} aria-hidden />
      {withLabel ? <span>{active ? t("remove") : t("add")}</span> : null}
    </button>
  );
}
