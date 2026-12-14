import { cn } from "@/lib/format";

/** ロゴマーク：器（ボウル）と山並みを重ねた、地元の食卓を表すシンボル */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("h-9 w-9", className)} aria-hidden>
      <rect width="40" height="40" rx="11" fill="#214D3D" />
      <path d="M8 21 L15 13 L19.5 18 L24 11 L32 21" fill="none" stroke="#F6F3EC" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M8 23.5 H32 C32 29.5 26.6 33 20 33 C13.4 33 8 29.5 8 23.5 Z" fill="#CB704B" />
    </svg>
  );
}

export function Logo({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className={cn("flex flex-col leading-none", inverted ? "text-white" : "text-forest")}>
        <span className="text-[10px] font-semibold tracking-[0.32em]">SAPPORO</span>
        <span className="mt-0.5 text-[17px] font-extrabold tracking-[0.02em]">LOCAL EATS</span>
      </span>
    </span>
  );
}
