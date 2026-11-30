"use client";

import { upload, uploadPresigned } from "@vercel/blob/client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { CAPTION_MAX } from "@/lib/ops/video-state";
import { buttonClass, inputClass } from "./ui";

/**
 * 動画のアップロード。
 *  - blob ：ブラウザから Vercel Blob へ直接（大きな動画でもOK・進み具合を表示）
 *  - local：開発用（サーバーに送って保存）
 *  - demo ：ファイルは送らず、名前と大きさだけ記録
 */
export function VideoUploader({
  assignmentId,
  token,
  mode,
  blob,
  label = "動画を選んで送る",
  initialCaption = "",
}: {
  assignmentId: string;
  token?: string;
  mode: "blob" | "local" | "demo" | null;
  /** Vercel Blob の接続方式と公開設定（mode が blob のとき） */
  blob?: { auth: "token" | "oidc"; access: "public" | "private" };
  label?: string;
  /** 前回の提出のキャプション（出し直しのときに最初から入れておく） */
  initialCaption?: string;
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [caption, setCaption] = useState(initialCaption);
  const captionOk = caption.trim().length > 0 && caption.length <= CAPTION_MAX;

  if (!mode) return <p className="text-sm text-amber-700">動画の保存先が未設定です（管理画面の「設定」を確認してください）。</p>;

  async function send(file: File) {
    setError(null);
    try {
      if (!captionOk) throw new Error("先にキャプション（投稿の文章）を入力してください");
      if (!file.type.startsWith("video/")) throw new Error("動画ファイルを選んでください");
      let res: Response;
      if (mode === "blob") {
        // 先に送れるかを確認（送れない理由をわかる言葉で出すため）
        setBusy("確認しています…");
        const check = (await fetch("/api/ops/video/check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ assignmentId, token, size: file.size }),
        })
          .then((r) => r.json())
          .catch(() => null)) as { ok?: boolean; message?: string; detail?: string } | null;
        if (check && !check.ok) throw new Error(`${check.message ?? "送れませんでした"}${check.detail ? `（詳細：${check.detail}）` : ""}`);
        const ext = (file.name.split(".").pop() ?? "mp4").replace(/[^a-z0-9]/gi, "").slice(0, 5) || "mp4";
        const opts = {
          access: blob?.access ?? "public",
          handleUploadUrl: "/api/ops/video/token",
          clientPayload: JSON.stringify({ assignmentId, token }),
          multipart: file.size > 20 * 1024 * 1024,
          onUploadProgress: (p: { percentage: number }) => setBusy(`動画を送信中… ${Math.floor(p.percentage)}%`),
        } as const;
        const path = `videos/${assignmentId}/${Date.now()}.${ext}`;
        let uploaded: { url: string };
        try {
          uploaded = blob?.auth === "oidc" ? await uploadPresigned(path, file, opts) : await upload(path, file, opts);
        } catch (e) {
          const raw = e instanceof Error ? e.message : String(e);
          throw new Error(
            /network|fetch|abort/i.test(raw)
              ? `通信が切れて送れませんでした。Wi-Fiにつないで、送り終わるまで画面を閉じずにもう一度お試しください（詳細：${raw}）`
              : `動画を送れませんでした。時間をおいてもう一度お試しください。続く場合はこの画面のスクリーンショットを担当者に送ってください（詳細：${raw}）`,
          );
        }
        setBusy("登録しています…");
        res = await fetch("/api/ops/video/complete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ assignmentId, token, url: uploaded.url, caption }),
        });
      } else {
        setBusy("動画を送信中…");
        const fd = new FormData();
        fd.set("assignmentId", assignmentId);
        if (token) fd.set("token", token);
        fd.set("caption", caption);
        if (mode === "local") fd.set("file", file);
        else {
          fd.set("size", String(file.size));
          fd.set("type", file.type);
        }
        res = await fetch("/api/ops/video/local", { method: "POST", body: fd });
      }
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string };
      if (!body.ok) throw new Error(body.message ?? "送信に失敗しました");
    } catch (e) {
      setError(e instanceof Error ? e.message : "送信に失敗しました");
    } finally {
      setBusy(null);
      if (input.current) input.current.value = "";
      router.refresh();
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm">
        <span className="mb-1 block font-bold">
          キャプション（投稿の文章）<span className="ml-1 text-xs text-rose-600">必須</span>
        </span>
        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          rows={6}
          maxLength={CAPTION_MAX}
          disabled={Boolean(busy)}
          placeholder={"投稿するときの文章を、ハッシュタグも含めてそのまま入れてください。\n動画と一緒にお店に確認してもらいます。"}
          className={inputClass}
        />
        <span className="mt-0.5 block text-right text-xs text-muted">
          {caption.length}／{CAPTION_MAX}文字
        </span>
      </label>
      <input ref={input} id={`video-${assignmentId}`} type="file" accept="video/*" className="sr-only" onChange={(e) => e.target.files?.[0] && send(e.target.files[0])} />
      <label
        htmlFor={`video-${assignmentId}`}
        aria-disabled={!captionOk}
        onClick={(e) => {
          if (!captionOk) {
            e.preventDefault();
            setError("先にキャプション（投稿の文章）を入力してください");
          }
        }}
        className={cn(buttonClass("primary"), "w-full cursor-pointer", (busy || !captionOk) && "opacity-60", busy && "pointer-events-none")}
      >
        {busy ?? label}
      </label>
      {busy && <p className="text-xs text-muted">送信が終わるまで、この画面を閉じないでください。</p>}
      {error && <p className="whitespace-pre-wrap break-words text-sm text-rose-700">{error}</p>}
    </div>
  );
}
