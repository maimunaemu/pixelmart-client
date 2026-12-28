import { PaymentResult } from "@/components/checkout/payment-result";

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const { orderId } = await searchParams;
  return <PaymentResult result="success" orderId={orderId} />;
}
