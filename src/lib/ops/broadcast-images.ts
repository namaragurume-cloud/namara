import "server-only";
import { absoluteUrl } from "@/lib/utils";
import { blobs } from "./db";
import { newToken } from "./util";

/** 全体連絡の画像。キーは推測できない長さにして、URLを知っている人だけが見られるようにする */
const blobKey = (key: string) => `bc:${key}`;
const KEY_RE = /^[A-Za-z0-9_-]{16,64}$/;

export const isBroadcastImageKey = (key: string) => KEY_RE.test(key);

/** LINEやメールから開く画像のURL（https） */
export const broadcastImageUrl = (key: string) => absoluteUrl(`/api/ops/broadcast-image/${key}.jpg`);

/** 1枚の上限（base64の文字数）。LINEの画像は1MBまで */
const MAX_B64 = 950_000;

/** フォームから来た画像（JPEGのdata URL）を保存してキーを返す。形式が違うものは無視 */
export async function saveBroadcastImages(dataUrls: string[]): Promise<string[]> {
  const keys: string[] = [];
  for (const d of dataUrls.slice(0, 4)) {
    const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(d);
    if (!m || m[1].length > MAX_B64) continue;
    const key = newToken(18).replace(/[^A-Za-z0-9_-]/g, "");
    await blobs.set(blobKey(key), m[1]);
    keys.push(key);
  }
  return keys;
}

export async function getBroadcastImage(key: string): Promise<Buffer | null> {
  if (!isBroadcastImageKey(key)) return null;
  const data = await blobs.get(blobKey(key)).catch(() => null);
  return data ? Buffer.from(data, "base64") : null;
}
