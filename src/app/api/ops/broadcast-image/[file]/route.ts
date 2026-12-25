import { getBroadcastImage } from "@/lib/ops/broadcast-images";

/** 全体連絡に付けた画像（LINEの画像メッセージやメールのリンクから開く） */
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const data = await getBroadcastImage(file.replace(/\.jpe?g$/i, ""));
  if (!data) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(data), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable", "X-Robots-Tag": "noindex" },
  });
}
