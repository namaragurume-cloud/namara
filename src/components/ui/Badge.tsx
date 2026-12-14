import { cn } from "@/lib/format";

export function Pill({ children, tone = "neutral", className }: { children: React.ReactNode; tone?: "neutral" | "forest" | "terra" | "outline" | "warn"; className?: string }) {
  const tones = {
    neutral: "bg-cream-200 text-ink",
    forest: "bg-forest-50 text-forest",
    terra: "bg-terra-50 text-terra-600",
    outline: "border border-line text-ink-soft",
    warn: "bg-amber-50 text-warn",
  } as const;
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium leading-none", tones[tone], className)}>{children}</span>;
}

export function DemoBadge({ label, className }: { label: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-md border border-dashed border-terra/70 bg-white/85 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-terra-600", className)}>
      {label}
    </span>
  );
}
