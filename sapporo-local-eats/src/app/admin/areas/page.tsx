import { EntityAdmin } from "@/components/admin/EntityAdmin";

export const metadata = { title: "エリア管理" };

export default function Page() {
  return <EntityAdmin type="areas" />;
}
