import { notFound } from "next/navigation";
import { DashboardView } from "@/components/dashboard/dashboard-view";

export default async function AddSellerProductPage({
  params,
}: {
  params: Promise<{ role: string }>;
}) {
  const { role } = await params;
  if (role !== "seller") notFound();
  return <DashboardView role="seller" section="products/add" />;
}
