import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import { AdminShell } from "@/components/admin/AdminShell";
import "../globals.css";

const noto = Noto_Sans_JP({ subsets: ["latin"], variable: "--font-cjk", display: "swap", preload: false });

export const metadata: Metadata = {
  title: { default: "管理画面（デモ）", template: "%s | 管理画面（デモ）" },
  robots: { index: false, follow: false },
};

/** 公開サイトとは別のルートレイアウト。本番データの管理には認証（Supabase Auth 等）の接続が必要 */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="ja" className={noto.variable}>
      <body className="bg-cream font-sans text-ink antialiased">
        <AdminShell>{children}</AdminShell>
      </body>
    </html>
  );
}
