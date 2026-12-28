import { SellerStorefront } from "@/components/products/seller-storefront";

export default async function SellerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SellerStorefront sellerId={id} />;
}
