"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ChartColumn, Inbox, Languages, LayoutDashboard, MapPinned, MessageSquare, Store, UserRound, UtensilsCrossed } from "lucide-react";
import { cn } from "@/lib/format";

const nav = [
  { href: "/admin", label: "ダッシュボード", icon: LayoutDashboard },
  { href: "/admin/restaurants", label: "店舗管理", icon: Store },
  { href: "/admin/areas", label: "エリア管理", icon: MapPinned },
  { href: "/admin/cuisines", label: "料理ジャンル管理", icon: UtensilsCrossed },
  { href: "/admin/creators", label: "発信者管理", icon: UserRound },
  { href: "/admin/articles", label: "特集記事管理", icon: BookOpen },
  { href: "/admin/translations", label: "翻訳管理", icon: Languages },
  { href: "/admin/reviews", label: "口コミ管理", icon: MessageSquare },
  { href: "/admin/inquiries", label: "お問い合わせ管理", icon: Inbox },
  { href: "/admin/analytics", label: "利用状況", icon: ChartColumn },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="min-h-dvh">
      <div role="note" className="bg-terra px-4 py-2 text-center text-sm font-semibold text-white">
        デモ管理画面：操作内容はこのブラウザ内（localStorage）にのみ保存され、公開サイトの実データ・データベースには反映されません。
      </div>
      <div className="flex flex-col md:flex-row">
        <aside className="border-b border-line bg-forest-900 text-white md:sticky md:top-0 md:h-[calc(100dvh-36px)] md:w-60 md:shrink-0 md:border-b-0">
          <div className="flex items-center justify-between px-5 py-4">
            <Link href="/admin" className="font-bold tracking-wide">
              SAPPORO LOCAL EATS
              <span className="block text-xs font-normal text-white/60">管理画面（デモ）</span>
            </Link>
          </div>
          <nav aria-label="管理メニュー" className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:overflow-visible">
            {nav.map(({ href, label, icon: Icon }) => {
              const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
              return (
                <Link key={href} href={href} aria-current={active ? "page" : undefined} className={cn("flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm", active ? "bg-white/15 font-semibold" : "text-white/75 hover:bg-white/10 hover:text-white")}>
                  <Icon size={16} aria-hidden />
                  {label}
                </Link>
              );
            })}
          </nav>
          <div className="hidden px-5 pt-4 text-xs text-white/60 md:block">
            <Link href="/ja" className="underline hover:text-white">公開サイトを開く</Link>
          </div>
        </aside>
        <main id="main" className="min-w-0 flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
