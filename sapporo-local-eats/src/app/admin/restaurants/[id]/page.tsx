import { RestaurantEditor } from "@/components/admin/RestaurantEditor";

export const metadata = { title: "店舗の編集" };

export default async function Page({ params }: PageProps<"/admin/restaurants/[id]">) {
  const { id } = await params;
  return <RestaurantEditor id={id} />;
}
