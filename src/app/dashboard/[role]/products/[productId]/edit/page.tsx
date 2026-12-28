import { notFound } from "next/navigation";
import { SellerProductForm } from "@/components/products/seller-product-form";

export default async function EditSellerProductPage({
  params,
}: {
  params: Promise<{ role: string; productId: string }>;
}) {
  const { role, productId } = await params;
  if (role !== "seller") notFound();
  return <SellerProductForm productId={productId} />;
}
