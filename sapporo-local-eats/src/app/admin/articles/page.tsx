import { EntityAdmin } from "@/components/admin/EntityAdmin";

export const metadata = { title: "特集記事管理" };

export default function Page() {
  return <EntityAdmin type="articles" />;
}
