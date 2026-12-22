import "server-only";

/** 外部サービスの接続状況（環境変数が揃っているか） */
export const integrations = {
  supabase: () => Boolean(process.env.NEXT_PUBLIC_SLE_SUPABASE_URL && process.env.SLE_SUPABASE_SERVICE_ROLE_KEY),
  mail: () => Boolean(process.env.SLE_RESEND_API_KEY && process.env.SLE_MAIL_FROM && process.env.SLE_MAIL_TO),
};

/** フォームの送信先（メール通知または Supabase への保存）が設定済みか */
export const formsConfigured = () => integrations.mail() || integrations.supabase();
