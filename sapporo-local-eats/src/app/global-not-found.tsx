import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = { title: "404 | SAPPORO LOCAL EATS", robots: { index: false } };

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="bg-cream font-sans text-ink">
        <main className="mx-auto max-w-xl px-6 py-24 text-center">
          <p className="font-mono text-sm text-terra-600">404</p>
          <h1 className="mt-2 text-3xl font-bold">Page not found</h1>
          <p lang="ja" className="mt-2 text-ink-soft">ページが見つかりません</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/en" className="rounded-full bg-forest px-5 py-2.5 font-semibold text-white">Home (English)</Link>
            <Link href="/ja" lang="ja" className="rounded-full border border-line bg-white px-5 py-2.5 font-semibold">トップページ（日本語）</Link>
          </div>
        </main>
      </body>
    </html>
  );
}
