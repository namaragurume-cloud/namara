import "server-only";

/** 外部サービスの接続状況（環境変数が揃っているか） */
export const integrations = {
  supabase: () => Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY),
  mail: () => Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM && process.env.MAIL_TO),
};

/** フォームの送信先（メール通知または Supabase への保存）が設定済みか */
export const formsConfigured = () => integrations.mail() || integrations.supabase();
