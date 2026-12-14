import { Dashboard } from "@/components/admin/Dashboard";

export const metadata = { title: "ダッシュボード" };

export default function AdminHome() {
  const connections = {
    supabase: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY),
    mail: Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM && process.env.MAIL_TO),
    auth: Boolean(process.env.ADMIN_BASIC_AUTH_USER && process.env.ADMIN_BASIC_AUTH_PASSWORD),
    indexing: process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true",
  };
  return <Dashboard connections={connections} />;
}
