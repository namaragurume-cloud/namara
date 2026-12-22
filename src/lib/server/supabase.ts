import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { integrations } from "./config";

let client: SupabaseClient | null = null;

/**
 * サーバー専用の Supabase クライアント（service role）。
 * 口コミ・お問い合わせ・計測イベントの書き込みにのみ使用する。キーはブラウザに渡さない。
 */
export function supabaseAdmin(): SupabaseClient | null {
  if (!integrations.supabase()) return null;
  client ??= createClient(process.env.NEXT_PUBLIC_SLE_SUPABASE_URL!, process.env.SLE_SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  return client;
}
