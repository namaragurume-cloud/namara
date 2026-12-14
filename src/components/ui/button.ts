import { cn } from "@/lib/format";

type Variant = "primary" | "forest" | "outline" | "ghost" | "light";
type Size = "sm" | "md" | "lg";

/** shadcn/ui の Button と同じ考え方のクラス生成（Link・button の両方で使う） */
export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  const base = "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap";
  const variants: Record<Variant, string> = {
    primary: "bg-terra-600 text-white hover:bg-[#9e4f30]",
    forest: "bg-forest text-white hover:bg-forest-800",
    outline: "border border-ink/15 bg-white text-ink hover:border-ink/40",
    ghost: "text-ink hover:bg-ink/5",
    light: "bg-white text-forest hover:bg-cream",
  };
  const sizes: Record<Size, string> = { sm: "h-9 px-4 text-sm", md: "h-11 px-5 text-[15px]", lg: "h-14 px-7 text-base" };
  return cn(base, variants[variant], sizes[size], className);
}
