import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CaseStudy } from "@/data/cases";
import { getCreatorById } from "@/data/creators";

export function CaseStudyCard({ item }: { item: CaseStudy }) {
  const creator = getCreatorById(item.creatorId);
  const team = (item.creatorIds ?? [])
    .map((id) => getCreatorById(id))
    .filter((c) => c !== undefined);
  return (
    <Link
      href={`/works/${item.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-[24px] bg-white text-ink transition-all duration-500 ease-out-expo hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-30px_rgba(0,0,0,0.45)]"
    >
      <div
        className={`relative ${item.thumbnail ? "aspect-[4/5]" : "aspect-[16/10]"} overflow-hidden bg-[radial-gradient(120%_100%_at_20%_0%,#5a2a1c_0%,#1a1311_100%)]`}
      >
        {(item.thumbnail ?? item.image) && (
          <Image
            src={(item.thumbnail ?? item.image)!}
            alt={`${item.title}の投稿画像`}
            fill
            sizes="(min-width: 1024px) 30vw, 80vw"
            className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 text-white">
          <p className="text-xs text-white/70">{item.metric.label}</p>
          {item.metric.value ? (
            <>
              <p className="num mt-1 text-4xl font-extrabold md:text-5xl">
                {item.metric.value}
              </p>
              {item.metric.note && (
                <p className="mt-1.5 text-xs text-white/85">{item.metric.note}</p>
              )}
            </>
          ) : (
            <p className="mt-1 flex flex-wrap items-baseline gap-x-2 font-extrabold">
              <span className="num text-lg text-white/70">
                {item.metric.before}
              </span>
              <ArrowRight
                size={18}
                aria-label="から"
                className="self-center text-brand"
              />
              <span className="num text-3xl md:text-4xl">
                {item.metric.after}
              </span>
            </p>
          )}
        </div>
        <span className="num absolute top-5 left-6 text-xs font-semibold tracking-[0.25em] text-white/70">
          CASE {item.no}
        </span>
        {!item.published && (
          <span className="absolute top-4 right-4 rounded-full bg-brand px-3 py-1 text-[10px] font-bold text-white">
            非公開プレビュー
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        {team.length > 0 && (
          <div className="mb-4 flex items-center gap-3 border-b border-line pb-4 text-xs text-muted">
            <span className="flex shrink-0 -space-x-2">
              {team.map((c) =>
                c.image ? (
                  <Image
                    key={c.id}
                    src={c.image}
                    alt=""
                    width={32}
                    height={32}
                    className="size-8 rounded-full object-cover ring-2 ring-white"
                  />
                ) : null,
              )}
            </span>
            <span className="leading-relaxed">
              <span className="block font-bold text-ink">起用した発信者</span>
              {item.creatorsLabel}
            </span>
          </div>
        )}
        {team.length === 0 && creator && (
          <p className="mb-4 flex items-center gap-2.5 border-b border-line pb-4 text-xs text-muted">
            {creator.image && (
              <Image
                src={creator.image}
                alt=""
                width={32}
                height={32}
                className="size-8 rounded-full object-cover ring-1 ring-line"
              />
            )}
            <span>
              <span className="block font-bold text-ink">
                {creator.name ?? creator.account}
              </span>
              の投稿
            </span>
          </p>
        )}
        <p className="text-xs font-semibold text-muted">{item.industry}</p>
        <h3 className="mt-2 text-lg font-bold leading-relaxed">{item.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {item.summary}
        </p>
        {item.stats && item.stats.length > 0 && (
          <dl className="mt-5 grid grid-cols-3 gap-2">
            {item.stats.map((st) => (
              <div key={st.label} className="rounded-xl bg-mist px-2.5 py-3">
                <dt className="text-[10px] leading-snug text-muted">
                  {st.label}
                </dt>
                <dd className="num mt-1 text-[15px] leading-tight font-extrabold text-brand">
                  {st.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
        <p className="mt-auto flex items-center gap-2 pt-6 text-sm font-bold group-hover:text-brand">
          事例を詳しく見る
          <ArrowRight
            size={16}
            aria-hidden="true"
            className="transition-transform group-hover:translate-x-1"
          />
        </p>
      </div>
    </Link>
  );
}
