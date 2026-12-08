import Image from "next/image";
import { ArrowRight, ArrowUpRight, MapPin, UserRound } from "lucide-react";
import { formatFollowers, type CreatorView } from "@/data/creators";
import { showFollowerCounts } from "@/data/site";
import { InstagramIcon } from "./InstagramIcon";
import { TrackedLink } from "./TrackedLink";

export function CreatorCard({ creator }: { creator: CreatorView }) {
  const label = creator.name ?? creator.account;
  const contactHref = `/contact?creator=${encodeURIComponent(`${label}（@${creator.account}）`)}`;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white sm:rounded-[24px] transition-all duration-500 ease-out-expo hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-30px_rgba(0,0,0,0.3)]">
      <div className="relative aspect-square overflow-hidden bg-mist">
        {creator.image ? (
          <Image
            src={creator.image}
            alt={`${label}のプロフィール画像`}
            fill
            sizes="(min-width: 1024px) 30vw, 45vw"
            className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
          />
        ) : (
          <div
            className="grid h-full place-items-center text-ink/20"
            role="img"
            aria-label="プロフィール画像（未設定）"
          >
            <UserRound size={72} strokeWidth={1.2} />
          </div>
        )}
        {creator.inbound && (
          <span className="absolute top-2.5 left-2.5 rounded-full bg-ink/85 px-2.5 py-1 text-[10px] font-bold tracking-wider text-white backdrop-blur sm:top-3 sm:left-3 sm:px-3">
            INBOUND
          </span>
        )}
        {!creator.published && (
          <span className="absolute top-3 left-3 rounded-full bg-brand px-3 py-1 text-[10px] font-bold text-white">
            非公開プレビュー
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3.5 sm:p-6">
        <p className="text-sm leading-snug font-bold sm:text-lg">{label}</p>
        {creator.profile && (
          <p className="mt-1 text-[11px] text-ink/70 sm:text-sm">
            {creator.profile}
          </p>
        )}
        <a
          href={creator.profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-flex max-w-full items-center gap-1 self-start text-[11px] text-muted transition-colors hover:text-brand sm:gap-1.5 sm:text-sm"
        >
          <InstagramIcon size={13} className="shrink-0" />
          <span className="truncate">@{creator.account}</span>
          <ArrowUpRight
            size={13}
            aria-hidden="true"
            className="hidden shrink-0 sm:block"
          />
          <span className="sr-only">
            （{creator.platform}を新しいタブで開きます）
          </span>
        </a>

        {showFollowerCounts && creator.followers !== undefined && (
          <p className="mt-3 flex items-baseline gap-1 sm:mt-5 sm:gap-1.5">
            <span className="num text-xl font-extrabold sm:text-3xl">
              {formatFollowers(creator.followers)}
            </span>
            <span className="text-[11px] text-muted sm:text-xs">
              フォロワー
            </span>
          </p>
        )}

        {creator.areas.length > 0 && (
          <p className="mt-4 flex items-center gap-1.5 text-sm text-muted">
            <MapPin size={15} aria-hidden="true" />
            <span className="sr-only">活動エリア：</span>
            {creator.areas.join("・")}
          </p>
        )}
        {creator.genres.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="得意ジャンル">
            {creator.genres.map((g) => (
              <li
                key={g}
                className="rounded-full bg-mist px-3 py-1 text-xs font-semibold"
              >
                {g}
              </li>
            ))}
          </ul>
        )}

        {creator.examples && creator.examples.length > 0 && (
          <div className="mt-5">
            <p className="text-xs font-bold text-muted">投稿事例</p>
            <ul className="mt-2 space-y-1.5">
              {creator.examples.map((ex) => (
                <li key={ex.url}>
                  <a
                    href={ex.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm underline decoration-line underline-offset-4 hover:text-brand"
                  >
                    {ex.title}
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <TrackedLink
          href={contactHref}
          event="cta_click"
          params={{ location: "creator_card", creator: creator.id }}
          className="group/btn mt-auto flex min-h-11 items-center justify-between gap-1 border-t border-line pt-3 text-xs font-bold transition-colors hover:text-brand sm:min-h-12 sm:gap-2 sm:pt-5 sm:text-sm"
        >
          <span className="sm:hidden">この発信者で相談</span>
          <span className="hidden sm:inline">この発信者を含めて相談する</span>
          <ArrowRight
            size={16}
            aria-hidden="true"
            className="shrink-0 transition-transform group-hover/btn:translate-x-1"
          />
        </TrackedLink>
      </div>
    </article>
  );
}
