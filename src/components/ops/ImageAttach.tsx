"use client";

import { useRef, useState } from "react";
import { buttonClass } from "./ui";

/** 1枚あたりの上限（base64の文字数）。LINEの画像は1MBまでなので、それより小さくする */
const MAX_B64 = 900_000;
const MAX_SIDE = 1600;

async function shrink(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  let side = MAX_SIDE;
  let quality = 0.85;
  for (let i = 0; i < 6; i++) {
    const scale = Math.min(1, side / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const url = canvas.toDataURL("image/jpeg", quality);
    if (url.length - 23 <= MAX_B64) return url;
    side = Math.round(side * 0.8);
    quality = Math.max(0.6, quality - 0.07);
  }
  throw new Error("too large");
}

/** 全体連絡に付ける画像（最大 max 枚）。選ぶとスマホで見やすい大きさに縮めて、フォームに入れる */
export function ImageAttach({ name, max = 4 }: { name: string; max?: number }) {
  const [images, setImages] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function onFiles(files: FileList | null) {
    setError("");
    if (!files?.length) return;
    const room = max - images.length;
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (list.length === 0) return setError("画像ファイルを選んでください");
    if (list.length > room) setError(`画像は${max}枚までです。最初の${room}枚だけ付けました`);
    setBusy(true);
    const added: string[] = [];
    for (const f of list.slice(0, room)) {
      try {
        added.push(await shrink(f));
      } catch {
        setError("読み込めない画像がありました。JPEGかPNGで試してください");
      }
    }
    setImages((prev) => [...prev, ...added].slice(0, max));
    setBusy(false);
    if (input.current) input.current.value = "";
  }

  return (
    <div className="space-y-2">
      {images.map((src, i) => (
        <input key={`h${i}`} type="hidden" name={name} value={src} />
      ))}
      {images.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {images.map((src, i) => (
            <li key={i} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`添付画像${i + 1}`} className="size-24 rounded-xl border border-line object-cover" />
              <button
                type="button"
                aria-label={`画像${i + 1}を外す`}
                className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-ink text-xs font-bold text-white"
                onClick={() => setImages((prev) => prev.filter((_, j) => j !== i))}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <input ref={input} type="file" accept="image/*" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
      {images.length < max && (
        <button type="button" disabled={busy} className={buttonClass("outline", "sm")} onClick={() => input.current?.click()}>
          {busy ? "読み込み中…" : images.length ? "＋ 画像を追加" : "画像を選ぶ"}
        </button>
      )}
      <p className="text-xs text-muted">
        {max}枚まで（{images.length}/{max}）。LINEでは本文のあとに画像として届き、メールでは画像を見るリンクが本文の最後に付きます。
      </p>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
