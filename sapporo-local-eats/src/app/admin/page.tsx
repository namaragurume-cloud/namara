import { Dashboard } from "@/components/admin/Dashboard";

export const metadata = { title: "ダッシュボード" };

export default function AdminHome() {
  const connections = {
    supabase: Boolean(process.env.NEXT_PUBLIC_SLE_SUPABASE_URL && process.env.SLE_SUPABASE_SERVICE_ROLE_KEY),
    mail: Boolean(process.env.SLE_RESEND_API_KEY && process.env.SLE_MAIL_FROM && process.env.SLE_MAIL_TO),
    auth: Boolean(process.env.SLE_ADMIN_BASIC_AUTH_USER && process.env.SLE_ADMIN_BASIC_AUTH_PASSWORD),
    indexing: process.env.NEXT_PUBLIC_SLE_ALLOW_INDEXING === "true",
  };
  return <Dashboard connections={connections} />;
}
