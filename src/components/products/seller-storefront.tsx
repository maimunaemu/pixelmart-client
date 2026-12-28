"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ProductCard } from "@/components/products/product-card";
import { Button } from "@/components/ui/button";
import { apiJson, readRecord } from "@/lib/api";
import { readProductList, type Product } from "@/lib/marketplace";

type Seller = { name: string; image?: string | null; bio?: string | null };
type Pagination = { total: number; page: number; limit: number; totalPages: number };

export function SellerStorefront({ sellerId }: { sellerId: string }) {
  const [seller, setSeller] = useState<Seller | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [page, setPage] = useState(1);
  const [completedRequest, setCompletedRequest] = useState("");
  const [requestError, setRequestError] = useState<{ key: string; message: string } | null>(null);
  const requestKey = `${sellerId}:${page}`;
  const loading = completedRequest !== requestKey;
  const error = requestError?.key === requestKey ? requestError.message : null;

  useEffect(() => {
    const controller = new AbortController();
    void apiJson(`/sellers/${encodeURIComponent(sellerId)}?page=${page}&limit=12`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then((value) => {
        const root = readRecord(value);
        const creator = readRecord(root.seller, "Seller");
        if (typeof creator.name !== "string") throw new Error("The seller response was incomplete.");
        const result = readProductList(value);
        if (!result.pagination) throw new Error("The seller response did not include pagination.");
        setSeller({
          name: creator.name,
          image: typeof creator.image === "string" ? creator.image : null,
          bio: typeof creator.bio === "string" ? creator.bio : null,
        });
        setProducts(result.products);
        setPagination(result.pagination);
        setRequestError(null);
        setCompletedRequest(requestKey);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setRequestError({
            key: requestKey,
            message: cause instanceof Error ? cause.message : "The creator storefront could not be loaded.",
          });
          setCompletedRequest(requestKey);
        }
      })
    return () => controller.abort();
  }, [page, requestKey, sellerId]);

  return (
    <main className="page-shell py-12 sm:py-16">
      {error ? (
        <div role="alert" className="rounded-2xl border border-destructive/25 bg-card p-6">
          <h1 className="font-semibold">Creator storefront unavailable</h1>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
        </div>
      ) : (
        <>
          <header className="flex items-center gap-5 rounded-3xl border border-border bg-card p-6 sm:p-8">
            {seller?.image ? (
              <Image src={seller.image} alt="" width={72} height={72} unoptimized className="size-16 rounded-full object-cover sm:size-[4.5rem]" />
            ) : (
              <span className="grid size-16 place-items-center rounded-full bg-accent text-2xl font-bold text-accent-foreground sm:size-[4.5rem]">
                {seller?.name.charAt(0).toUpperCase() ?? "…"}
              </span>
            )}
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">Independent creator</p>
              <h1 className="mt-1 truncate text-2xl font-semibold sm:text-3xl">{seller?.name ?? (loading ? "Loading creator…" : "Creator")}</h1>
              {seller?.bio && <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{seller.bio}</p>}
            </div>
          </header>
          <div className="mt-10 flex items-end justify-between gap-4">
            <div><p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">Creator catalogue</p><h2 className="mt-2 text-2xl font-semibold">Published products</h2></div>
            {pagination && <p className="text-sm text-muted-foreground">{pagination.total} products</p>}
          </div>
          {loading && products.length === 0 ? (
            <div className="mt-6 grid min-h-56 place-items-center rounded-2xl border border-border bg-card text-sm text-muted-foreground">Loading products…</div>
          ) : products.length > 0 ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => <ProductCard key={product._id} product={product} />)}
            </div>
          ) : (
            <p className="mt-6 rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">This creator has no published products yet.</p>
          )}
          {pagination && pagination.totalPages > 1 && (
            <nav className="mt-8 flex justify-center gap-3" aria-label="Creator product pages">
              <Button variant="outline" disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)}>Previous</Button>
              <span className="self-center text-sm text-muted-foreground">Page {page} of {pagination.totalPages}</span>
              <Button variant="outline" disabled={page >= pagination.totalPages || loading} onClick={() => setPage((value) => value + 1)}>Next</Button>
            </nav>
          )}
        </>
      )}
    </main>
  );
}
