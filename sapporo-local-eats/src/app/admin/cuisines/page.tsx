import { EntityAdmin } from "@/components/admin/EntityAdmin";

export const metadata = { title: "料理ジャンル管理" };

export default function Page() {
  return <EntityAdmin type="cuisines" />;
}
