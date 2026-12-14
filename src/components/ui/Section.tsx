import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/format";

export function SectionHeader({ eyebrow, title, lead, href, linkLabel, className }: { eyebrow?: string; title: string; lead?: string; href?: string; linkLabel?: string; className?: string }) {
  return (
    <div className={cn("mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 md:mb-8", className)}>
      <div className="max-w-2xl">
        {eyebrow ? <p className="eyebrow mb-2">{eyebrow}</p> : null}
        <h2 className="text-2xl font-bold tracking-tight md:text-[1.9rem]">{title}</h2>
        {lead ? <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{lead}</p> : null}
      </div>
      {href && linkLabel ? (
        <Link href={href} className="group inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:underline">
          {linkLabel}
          <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      ) : null}
    </div>
  );
}
