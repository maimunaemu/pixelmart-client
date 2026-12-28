"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, CircleAlert, LoaderCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { apiJson, money, readRecord, readRecords } from "@/lib/api";
import { clearCart } from "@/lib/cart";
import { dashboardPath, getRole } from "@/lib/auth-utils";

type PaymentState = "success" | "failed" | "cancelled";
type Order = { status: string; amount: number; items: Array<Record<string, unknown>> };

export function PaymentResult({
  result,
  orderId,
}: {
  result: PaymentState;
  orderId?: string;
}) {
  const { data: session, isPending } = authClient.useSession();
  const [order, setOrder] = useState<Order | null>(null);
  const [requestError, setRequestError] = useState<{ retry: number; message: string } | null>(null);
  const [completedRetry, setCompletedRetry] = useState(-1);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (
      result !== "success" ||
      isPending ||
      !session?.user ||
      getRole(session.user) !== "buyer" ||
      !orderId
    ) return;

    const controller = new AbortController();
    void apiJson(`/orders/${encodeURIComponent(orderId)}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then((value) => {
        const root = readRecord(value);
        const rawOrder = readRecord(root.order, "Order");
        if (typeof rawOrder.status !== "string" || typeof rawOrder.amount !== "number") {
          throw new Error("The order response was incomplete.");
        }
        const items = readRecords({ items: rawOrder.items }, "items", "Order");
        const loadedOrder = { status: rawOrder.status, amount: rawOrder.amount, items };
        setOrder(loadedOrder);
        setCompletedRetry(retry);
        if (loadedOrder.status === "paid") {
          try {
            clearCart();
          } catch (cause) {
            setRequestError({
              retry,
              message: cause instanceof Error ? cause.message : "The cart could not be cleared.",
            });
          }
        }
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setRequestError({
            retry,
            message: cause instanceof Error ? cause.message : "Payment status could not be checked.",
          });
          setCompletedRetry(retry);
        }
      })
    return () => controller.abort();
  }, [isPending, orderId, result, retry, session]);

  const checking = Boolean(
    result === "success" &&
    !isPending &&
    session?.user &&
    getRole(session.user) === "buyer" &&
    orderId &&
    completedRetry !== retry,
  );
  const accessError = !isPending && result === "success"
    ? !orderId
      ? "The payment return did not include an order reference."
      : session?.user && getRole(session.user) !== "buyer"
        ? "Sign in with the buyer account used for this order to check payment status."
        : null
    : null;
  const error = accessError ?? (requestError?.retry === retry ? requestError.message : null);

  const content = {
    success: {
      title: order?.status === "paid" ? "Payment confirmed." : "Checking your payment.",
      description: order?.status === "paid"
        ? "Your order is paid and your digital downloads are ready."
        : "PixelMart confirms every payment with the gateway before unlocking downloads.",
      Icon: order?.status === "paid" ? CheckCircle2 : LoaderCircle,
    },
    failed: {
      title: "Payment didn’t go through.",
      description: "No download was unlocked. You can return to your saved cart and try again.",
      Icon: XCircle,
    },
    cancelled: {
      title: "Payment was cancelled.",
      description: "Your cart is still saved. Continue checkout whenever you’re ready.",
      Icon: CircleAlert,
    },
  }[result];

  return (
    <main className="page-shell grid min-h-[65vh] place-items-center py-14">
      <section className="w-full max-w-2xl rounded-3xl border border-border bg-card p-7 text-center sm:p-10">
        <span className={`mx-auto grid size-14 place-items-center rounded-2xl ${result === "success" ? "bg-emerald-500/10 text-emerald-700" : result === "failed" ? "bg-destructive/10 text-destructive" : "bg-accent text-accent-foreground"}`}>
          <content.Icon className={`size-7 ${checking ? "animate-spin" : ""}`} />
        </span>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.15em] text-primary">Payment result</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{content.title}</h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted-foreground">{content.description}</p>
        {result === "success" && orderId && <p className="mt-4 break-all font-mono text-xs text-muted-foreground">Order {orderId}</p>}
        {checking && <p className="mt-5 text-sm text-muted-foreground">Loading verified order status…</p>}
        {error && <p role="alert" className="mt-5 rounded-xl border border-destructive/25 bg-background p-3 text-left text-sm text-destructive">{error}</p>}
        {order?.status === "paid" && (
          <div className="mt-7 rounded-2xl border border-border bg-background p-5 text-left">
            <div className="flex justify-between gap-4 text-sm"><span className="text-muted-foreground">Paid total</span><strong>{money(order.amount)}</strong></div>
            <div className="mt-4 grid gap-2">
              {order.items.map((item, index) => (
                <a key={`${String(item.productId)}-${index}`} href={`/api/products/${encodeURIComponent(String(item.productId))}/download`} className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2 text-sm font-semibold hover:bg-muted">
                  <span className="truncate">{typeof item.name === "string" ? item.name : "Digital product"}</span>
                  <span className="shrink-0 text-primary">Download</span>
                </a>
              ))}
            </div>
          </div>
        )}
        {result === "success" && orderId && !isPending && !session?.user && (
          <Link href={`/login?redirectTo=${encodeURIComponent(`/payment/success?orderId=${orderId ?? ""}`)}`} className="mt-6 inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground">Sign in to view your order</Link>
        )}
        {result === "success" && order?.status !== "paid" && !checking && session?.user && (
          <Button className="mt-5" variant="outline" onClick={() => setRetry((value) => value + 1)}>Check again</Button>
        )}
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {result === "success" && order?.status === "paid" && session?.user && (
            <Link href={`${dashboardPath(getRole(session.user))}/purchases`} className="inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground">My purchases</Link>
          )}
          {result !== "success" && <Link href="/cart" className="inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground">Return to cart</Link>}
          <Link href="/explore" className="inline-flex h-11 items-center rounded-xl border border-border px-5 text-sm font-semibold hover:bg-muted">Explore products</Link>
        </div>
      </section>
    </main>
  );
}
