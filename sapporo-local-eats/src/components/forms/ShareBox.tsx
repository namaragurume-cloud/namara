"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Check, Copy, Download, Share2 } from "lucide-react";
import QRCode from "qrcode";
import { buttonClass } from "@/components/ui/button";
import { track } from "@/lib/analytics-client";

/** URL のコピー・端末の共有機能・QRコード（PNG保存可）で、サイトを旅行者に紹介する */
export function ShareBox({ url: fallbackUrl, path, title }: { url: string; path: string; title: string }) {
  const t = useTranslations("share");
  const tf = useTranslations("forms");
  const [qr, setQr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [url, setUrl] = useState(fallbackUrl);

  useEffect(() => {
    // NEXT_PUBLIC_SLE_SITE_URL が未設定でも、実際に開いているドメインのURLを案内する
    // eslint-disable-next-line react-hooks/set-state-in-effect -- origin はマウント後にしか分からない
    if (!process.env.NEXT_PUBLIC_SLE_SITE_URL) setUrl(`${window.location.origin}${path}`);
  }, [path]);

  useEffect(() => {
    QRCode.toDataURL(url, { width: 480, margin: 2, color: { dark: "#214D3D", light: "#FFFFFF" } }).then(setQr).catch(() => setQr(null));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- ブラウザ機能の有無はマウント後にしか分からない
    setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, [url]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      track("share", { method: "copy" });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* クリップボードが使えない環境では何もしない */
    }
  }

  return (
    <div className="grid gap-6 rounded-3xl border border-line bg-white p-6 md:grid-cols-[1fr_auto] md:items-center">
      <div>
        <h3 className="text-lg font-bold">{t("title")}</h3>
        <p className="mt-3 break-all rounded-xl bg-cream px-3.5 py-2.5 font-mono text-sm">{url}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={copy} className={buttonClass("primary", "md")}>
            {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
            <span aria-live="polite">{copied ? t("copied") : t("copy")}</span>
          </button>
          {canShare ? (
            <button
              type="button"
              onClick={() => {
                track("share", { method: "native" });
                navigator.share({ title, url }).catch(() => undefined);
              }}
              className={buttonClass("outline", "md")}
            >
              <Share2 size={16} aria-hidden />
              {t("native")}
            </button>
          ) : null}
          {qr ? (
            <a href={qr} download="sapporo-local-eats-qr.png" onClick={() => track("share", { method: "qr_download" })} className={buttonClass("outline", "md")}>
              <Download size={16} aria-hidden />
              {tf("qrDownload")}
            </a>
          ) : null}
        </div>
        <p className="mt-3 text-sm text-ink-soft">{t("qrNote")}</p>
      </div>
      <figure className="mx-auto w-44 text-center">
        {qr ? (
          // eslint-disable-next-line @next/next/no-img-element -- data URL のQRコード
          <img src={qr} alt={`${t("qr")}: ${url}`} width={176} height={176} className="rounded-xl border border-line" />
        ) : (
          <div className="size-44 rounded-xl bg-cream" />
        )}
        <figcaption className="mt-1 text-xs text-ink-soft">{t("qr")}</figcaption>
      </figure>
    </div>
  );
}
