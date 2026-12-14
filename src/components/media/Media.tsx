import Image from "next/image";
import type { Locale } from "@/i18n/locales";
import { tx } from "@/lib/l10n";
import type { MediaImage } from "@/lib/types";
import { cn } from "@/lib/format";
import { FoodArt } from "./FoodArt";

/** 写真（許諾済み）があれば写真、なければイラストを表示する */
export function Media({
  image,
  locale,
  className,
  sizes = "(min-width: 1024px) 33vw, 100vw",
  priority,
  label,
}: {
  image: MediaImage;
  locale: Locale;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** イラスト時に右下へ小さく表示する注記 */
  label?: string;
}) {
  const alt = tx(image.alt, locale);
  return (
    <div className={cn("relative overflow-hidden bg-cream-200", className)}>
      {image.src ? (
        <Image src={image.src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <FoodArt kind={image.art} tone={image.tone} title={alt} className="absolute inset-0 h-full w-full" />
      )}
      {!image.src && label ? (
        <span className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-black/45 px-2 py-0.5 text-[10px] font-medium text-white/90 backdrop-blur-sm">
          {label}
        </span>
      ) : null}
    </div>
  );
}
