"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { apiJson, money, readRecord } from "@/lib/api";
import { readCart, type CartItem } from "@/lib/cart";
import { getRole } from "@/lib/auth-utils";
import { parseProduct, type Product } from "@/lib/marketplace";
import { toast } from "sonner";

type CheckoutLine = { item: CartItem; product: Product };
type CheckoutCustomer = {
  name: string;
  phone: string;
  address: string;
  city: string;
  postcode: string;
  country: string;
};

export function CheckoutPage() {
  const { data: session, isPending } = authClient.useSession();
  const [lines, setLines] = useState<CheckoutLine[]>([]);
  const [customer, setCustomer] = useState<CheckoutCustomer>({
    name: "",
    phone: "",
    address: "",
    city: "",
    postcode: "",
    country: "Bangladesh",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isPending) return;
    if (!session?.user || getRole(session.user) !== "buyer") return;
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const cart = readCart();
        const products = await Promise.all(cart.map(async (item) => {
          const value = await apiJson(`/products/${encodeURIComponent(item.productId)}`, {
            cache: "no-store",
            signal: controller.signal,
          });
          return { item, product: parseProduct(readRecord(value).product) };
        }));
        if (!controller.signal.aborted) setLines(products);
      } catch (cause) {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Your checkout could not be loaded.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [isPending, session]);

  const checkoutCustomer = {
    ...customer,
    name: customer.name || session?.user?.name || "",
    phone: customer.phone || (typeof session?.user?.phone === "string" ? session.user.phone : ""),
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const cart = readCart();
      if (cart.length === 0) throw new Error("Your cart is empty.");
      const payload = readRecord(await apiJson("/orders/checkout", {
        method: "POST",
        body: JSON.stringify({ items: cart, customer: checkoutCustomer }),
      }), "Checkout response");
      if (typeof payload.gatewayUrl !== "string" || typeof payload.orderId !== "string") {
        throw new Error("The payment gateway session response was incomplete.");
      }
      const gatewayUrl = new URL(payload.gatewayUrl);
      if (gatewayUrl.protocol !== "https:") throw new Error("The payment gateway did not provide a secure URL.");
      window.location.href = gatewayUrl.toString();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Checkout could not be started.");
      setSubmitting(false);
    }
  }

  if (isPending || (session?.user && getRole(session.user) === "buyer" && loading)) {
    return <main className="page-shell grid min-h-[60vh] place-items-center text-sm text-muted-foreground">Preparing secure checkout…</main>;
  }

  if (!session?.user) {
    return (
      <main className="page-shell py-16">
        <div className="mx-auto max-w-xl rounded-2xl border border-border bg-card p-8 text-center">
          <LockKeyhole className="mx-auto size-8 text-primary" />
          <h1 className="mt-4 text-2xl font-semibold">Sign in to checkout</h1>
          <p className="mt-2 text-sm text-muted-foreground">Your cart is saved in this browser. Sign in with a buyer account to continue.</p>
          <Link href="/login?redirectTo=%2Fcheckout" className="mt-5 inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground">Sign in</Link>
        </div>
      </main>
    );
  }

  if (getRole(session.user) !== "buyer") {
    return (
      <main className="page-shell py-16">
        <div className="mx-auto max-w-xl rounded-2xl border border-border bg-card p-8 text-center">
          <h1 className="text-2xl font-semibold">Buyer account required</h1>
          <p className="mt-2 text-sm text-muted-foreground">Only buyer accounts can purchase digital products.</p>
          <Link href="/explore" className="mt-5 inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground">Browse products</Link>
        </div>
      </main>
    );
  }

  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.item.quantity, 0);
  const total = lines.reduce((sum, line) => {
    const price = line.product.discountPrice !== null && line.product.discountPrice > 0
      ? line.product.discountPrice
      : line.product.price;
    return sum + price * line.item.quantity;
  }, 0);
  const discount = subtotal - total;
  return (
    <main className="page-shell py-12 sm:py-16">
      <Link href="/cart" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Back to cart</Link>
      <form onSubmit={submit} className="mt-5 grid gap-6 lg:grid-cols-[1fr_21rem]">
        <section>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">Secure checkout</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">Review your order.</h1>
          <p className="mt-3 text-sm text-muted-foreground">PixelMart calculates the final prices on the server before sending you to SSLCommerz.</p>
          {error && <p role="alert" className="mt-5 rounded-xl border border-destructive/25 bg-card p-4 text-sm text-destructive">{error}</p>}
          {lines.length === 0 && !error ? (
            <div className="mt-6 rounded-2xl border border-dashed border-border bg-card p-8 text-center">
              <p className="font-semibold">Your cart is empty.</p>
              <Link href="/explore" className="mt-3 inline-flex text-sm font-semibold text-primary">Explore products</Link>
            </div>
          ) : (
            <div className="mt-6 grid gap-3">
              {lines.map(({ item, product }) => (
                <article key={item.productId} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted">
                    <Image src={product.thumbnail} alt="" fill unoptimized sizes="80px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{product.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{product.fileType.toUpperCase()} · Quantity {item.quantity}</p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold">{money((product.discountPrice ?? product.price) * item.quantity)}</p>
                </article>
              ))}
            </div>
          )}
          {lines.length > 0 && (
            <section className="mt-6 rounded-2xl border border-border bg-card p-5 sm:p-6">
              <h2 className="text-lg font-semibold">Customer details for SSLCommerz</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5 text-sm font-medium">
                  Name
                  <input required maxLength={100} value={checkoutCustomer.name} onChange={(event) => setCustomer((value) => ({ ...value, name: event.target.value }))} className="h-10 rounded-xl border border-input bg-background px-3" />
                </label>
                <label className="grid gap-1.5 text-sm font-medium">
                  Phone
                  <input required type="tel" maxLength={32} value={checkoutCustomer.phone} onChange={(event) => setCustomer((value) => ({ ...value, phone: event.target.value }))} className="h-10 rounded-xl border border-input bg-background px-3" />
                </label>
                <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">
                  Billing address
                  <input required maxLength={200} value={customer.address} onChange={(event) => setCustomer((value) => ({ ...value, address: event.target.value }))} className="h-10 rounded-xl border border-input bg-background px-3" />
                </label>
                <label className="grid gap-1.5 text-sm font-medium">
                  City
                  <input required maxLength={100} value={customer.city} onChange={(event) => setCustomer((value) => ({ ...value, city: event.target.value }))} className="h-10 rounded-xl border border-input bg-background px-3" />
                </label>
                <label className="grid gap-1.5 text-sm font-medium">
                  Postal code
                  <input required maxLength={20} value={customer.postcode} onChange={(event) => setCustomer((value) => ({ ...value, postcode: event.target.value }))} className="h-10 rounded-xl border border-input bg-background px-3" />
                </label>
                <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">
                  Country
                  <input required maxLength={56} value={customer.country} onChange={(event) => setCustomer((value) => ({ ...value, country: event.target.value }))} className="h-10 rounded-xl border border-input bg-background px-3" />
                </label>
              </div>
            </section>
          )}
        </section>
        <aside className="h-fit rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="text-lg font-semibold">Order summary</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">You’ll complete payment on SSLCommerz’s secure gateway. A download is unlocked only after payment is verified.</p>
          <div className="mt-5 grid gap-3 border-t border-border pt-4 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{money(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Discount</span><span>−{money(discount)}</span></div>
            <div className="flex justify-between border-t border-border pt-3 font-semibold"><span>Final amount</span><strong>{money(total)}</strong></div>
          </div>
          <Button type="submit" disabled={submitting || lines.length === 0 || Boolean(error)} className="mt-5 h-11 w-full rounded-xl">
            {submitting ? "Connecting to payment…" : "Continue to SSLCommerz"}
          </Button>
          <p className="mt-3 text-center text-xs text-muted-foreground">Prices are rechecked before the order is created.</p>
        </aside>
      </form>
    </main>
  );
}
