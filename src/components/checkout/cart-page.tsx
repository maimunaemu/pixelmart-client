"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { apiJson, money, readRecord } from "@/lib/api";
import { cartUpdateEvent, readCart, saveCart, type CartItem } from "@/lib/cart";
import { parseProduct, type Product } from "@/lib/marketplace";
import { Button } from "@/components/ui/button";

type CartLine = { item: CartItem; product: Product | null; error?: string };

export function CartPage() {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const reload = useCallback(() => setRefreshKey((value) => value + 1), []);
  useEffect(() => {
    const update = () => reload();
    window.addEventListener(cartUpdateEvent, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(cartUpdateEvent, update);
      window.removeEventListener("storage", update);
    };
  }, [reload]);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const cart = readCart();
        const loaded = await Promise.all(cart.map(async (item): Promise<CartLine> => {
          try {
            const value = await apiJson(`/products/${encodeURIComponent(item.productId)}`, {
              cache: "no-store",
              signal: controller.signal,
            });
            const root = readRecord(value);
            return { item, product: parseProduct(root.product) };
          } catch (cause) {
            if (controller.signal.aborted) throw cause;
            return {
              item,
              product: null,
              error: cause instanceof Error ? cause.message : "Product is unavailable.",
            };
          }
        }));
        if (!controller.signal.aborted) setLines(loaded);
      } catch (cause) {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Your saved cart could not be loaded.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [refreshKey]);

  function updateQuantity(productId: string, quantity: number) {
    try {
      saveCart(
        readCart().map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.max(1, Math.min(20, quantity)) }
            : item,
        ),
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Your cart could not be updated.");
    }
  }

  function removeItem(productId: string) {
    try {
      saveCart(readCart().filter((item) => item.productId !== productId));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Your cart could not be updated.");
    }
  }

  const subtotal = lines.reduce(
    (sum, line) => sum + (line.product ? (line.product.discountPrice ?? line.product.price) * line.item.quantity : 0),
    0,
  );
  const hasUnavailableItems = lines.some((line) => !line.product);

  return (
    <main className="page-shell py-12 sm:py-16">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">Your selection</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">Shopping cart</h1>
      </header>
      {error && <p role="alert" className="mt-5 rounded-xl border border-destructive/25 bg-card p-4 text-sm text-destructive">{error}</p>}
      {loading ? (
        <div className="mt-7 grid min-h-56 place-items-center rounded-2xl border border-border bg-card text-sm text-muted-foreground">Loading your cart…</div>
      ) : lines.length === 0 ? (
        <div className="mt-7 rounded-2xl border border-dashed border-border bg-card p-10 text-center">
          <ShoppingBag className="mx-auto size-9 text-muted-foreground" />
          <h2 className="mt-4 text-xl font-semibold">Your cart is empty.</h2>
          <p className="mt-2 text-sm text-muted-foreground">Explore the catalogue and save a digital find for checkout.</p>
          <Link href="/explore" className="mt-5 inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground">Explore products</Link>
        </div>
      ) : (
        <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_21rem]">
          <div className="grid content-start gap-3">
            {lines.map(({ item, product, error: itemError }) => (
              <article key={item.productId} className="grid gap-4 rounded-2xl border border-border bg-card p-4 sm:grid-cols-[8rem_1fr_auto] sm:items-center">
                {product ? (
                  <Link href={`/products/${encodeURIComponent(product._id)}`} className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
                    <Image src={product.thumbnail} alt={product.name} fill unoptimized sizes="128px" className="object-cover" />
                  </Link>
                ) : <div className="grid aspect-[4/3] place-items-center rounded-xl bg-muted text-xs text-muted-foreground">Unavailable</div>}
                <div className="min-w-0">
                  {product ? (
                    <>
                      <p className="text-xs font-semibold uppercase tracking-wide text-primary">{product.categoryName}</p>
                      <Link href={`/products/${encodeURIComponent(product._id)}`} className="mt-1 block truncate font-semibold hover:text-primary">{product.name}</Link>
                      <p className="mt-1 text-xs text-muted-foreground">{product.fileType.toUpperCase()} download</p>
                      <p className="mt-2 font-semibold">{money(product.discountPrice ?? product.price)}</p>
                    </>
                  ) : <p className="font-semibold">{itemError ?? "Product unavailable"}</p>}
                </div>
                <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                  {product && (
                    <div className="flex items-center gap-1 rounded-xl border border-border p-1">
                      <button type="button" aria-label="Decrease quantity" disabled={item.quantity <= 1} onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="grid size-8 place-items-center rounded-lg hover:bg-muted disabled:opacity-40"><Minus className="size-3.5" /></button>
                      <span className="min-w-7 text-center text-sm font-semibold">{item.quantity}</span>
                      <button type="button" aria-label="Increase quantity" disabled={item.quantity >= 20} onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="grid size-8 place-items-center rounded-lg hover:bg-muted disabled:opacity-40"><Plus className="size-3.5" /></button>
                    </div>
                  )}
                  <button type="button" onClick={() => removeItem(item.productId)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-destructive hover:underline">
                    <Trash2 className="size-3.5" /> Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
          <aside className="h-fit rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h2 className="text-lg font-semibold">Order summary</h2>
            <div className="mt-5 flex justify-between text-sm"><span className="text-muted-foreground">Items</span><span>{lines.reduce((sum, line) => sum + line.item.quantity, 0)}</span></div>
            <div className="mt-3 flex justify-between border-t border-border pt-4 font-semibold"><span>Estimated total</span><span>{money(subtotal)}</span></div>
            <p className="mt-3 text-xs leading-5 text-muted-foreground">The final total is calculated securely by PixelMart during checkout.</p>
            <Link
              href="/checkout"
              onClick={(event) => {
                if (hasUnavailableItems) event.preventDefault();
              }}
              aria-disabled={hasUnavailableItems}
              tabIndex={hasUnavailableItems ? -1 : undefined}
              className={`mt-5 flex h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold ${hasUnavailableItems ? "pointer-events-none bg-muted text-muted-foreground" : "bg-primary text-primary-foreground hover:bg-[#ad4528]"}`}
            >
              Continue to checkout
            </Link>
            <Link href="/explore" className="mt-3 block text-center text-sm font-semibold text-muted-foreground hover:text-foreground">Continue browsing</Link>
          </aside>
        </div>
      )}
    </main>
  );
}
