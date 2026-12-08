import { Globe } from "lucide-react";
import type { CreatorView } from "@/data/creators";
import { CreatorCard } from "@/components/ui/CreatorCard";

/** インバウンド枠：訪日客向けのPRに起用できる発信者 */
export function InboundCreators({ creators }: { creators: CreatorView[] }) {
  if (creators.length === 0) return null;
  return (
    <div className="mt-12 grid items-center gap-6 rounded-[24px] border border-line bg-white p-5 sm:p-8 md:grid-cols-[1fr_auto] md:gap-10 md:p-10">
      <div>
        <p className="num flex items-center gap-2 text-xs font-semibold tracking-[0.25em] text-brand">
          <Globe size={15} aria-hidden="true" />
          INBOUND
        </p>
        <p className="mt-3 text-xl font-extrabold md:text-2xl">
          インバウンド枠
        </p>
        <p className="mt-3 max-w-lg text-sm leading-[1.9] text-ink/75">
          海外からのお客様に向けたPRには、札幌在住の海外出身の発信者をご提案できます。訪日観光客の集客をお考えの方も、お気軽にご相談ください。
        </p>
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:flex">
        {creators.map((c) => (
          <li key={c.id} className="md:w-[300px]">
            <CreatorCard creator={c} />
          </li>
        ))}
      </ul>
    </div>
  );
}
