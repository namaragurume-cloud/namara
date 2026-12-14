import { EntityAdmin } from "@/components/admin/EntityAdmin";

export const metadata = { title: "発信者管理" };

export default function Page() {
  return <EntityAdmin type="creators" />;
}
