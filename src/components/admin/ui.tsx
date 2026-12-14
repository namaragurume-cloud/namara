"use client";

import { cn } from "@/lib/format";
import type { TState } from "@/lib/admin-store";

export const inputCls = "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-forest focus:ring-2 focus:ring-forest/20";

export function PageTitle({ title, lead, actions }: { title: string; lead?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        {lead ? <p className="mt-1 text-sm text-ink-soft">{lead}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("rounded-2xl border border-line bg-white p-5", className)}>{children}</div>;
}

export function Field({ label, children, hint, className }: { label: string; children: React.ReactNode; hint?: string; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1 block text-xs font-semibold text-ink-soft">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-ink-soft">{hint}</span> : null}
    </label>
  );
}

const stateStyle: Record<TState, string> = {
  reviewed: "bg-forest-100 text-forest",
  unreviewed: "bg-terra-50 text-terra-600",
  missing: "bg-cream-200 text-ink-soft",
};
export const stateLabel: Record<TState, string> = { reviewed: "確認済み", unreviewed: "未確認（自動翻訳）", missing: "未登録" };

export function StateChip({ state, short }: { state: TState; short?: boolean }) {
  return (
    <span className={cn("inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold", stateStyle[state])} title={stateLabel[state]}>
      {short ? { reviewed: "✓ 確認済", unreviewed: "未確認", missing: "—" }[state] : stateLabel[state]}
    </span>
  );
}

export function StatusPill({ tone, children }: { tone: "ok" | "warn" | "muted" | "terra"; children: React.ReactNode }) {
  const map = { ok: "bg-forest-100 text-forest", warn: "bg-terra-50 text-terra-600", muted: "bg-cream-200 text-ink-soft", terra: "bg-terra text-white" };
  return <span className={cn("inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold", map[tone])}>{children}</span>;
}

export const btn = (variant: "primary" | "outline" | "danger" | "ghost" = "outline") =>
  cn(
    "inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors disabled:opacity-50",
    variant === "primary" && "bg-forest text-white hover:bg-forest-800",
    variant === "outline" && "border border-line bg-white hover:bg-cream",
    variant === "danger" && "border border-terra/40 bg-white text-terra-600 hover:bg-terra-50",
    variant === "ghost" && "hover:bg-cream",
  );
