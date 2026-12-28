"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { ProductCard } from "@/components/products/product-card";
import { RecommendationFinder } from "@/components/recommendations/recommendation-finder";
import { Button } from "@/components/ui/button";
import { apiJson } from "@/lib/api";
import { readCategories, readProductList, type Category, type Product } from "@/lib/marketplace";

type Pagination = { total: number; page: number; limit: number; totalPages: number };

const fileTypes = ["zip", "pdf", "png", "jpg", "jpeg", "svg", "mp4", "txt"];
const sortOptions = [
  ["recent", "Recently added"],
  ["popular", "Most popular"],
  ["rating", "Top rated"],
  ["price_asc", "Price: low to high"],
  ["price_desc", "Price: high to low"],
];

export function ExploreCatalog() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const params = new URLSearchParams(query);
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const [categoryLoading, setCategoryLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [search, setSearch] = useState(params.get("search") ?? "");
  const [category, setCategory] = useState(params.get("category") ?? "");
  const [minPrice, setMinPrice] = useState(params.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(params.get("maxPrice") ?? "");
  const [minRating, setMinRating] = useState(params.get("minRating") ?? "");
  const [fileType, setFileType] = useState(params.get("fileType") ?? "");
  const [sort, setSort] = useState(params.get("sort") ?? "recent");
  const page = Math.max(1, Number(params.get("page") ?? "1") || 1);

  useEffect(() => {
    const controller = new AbortController();
    void apiJson("/categories", { cache: "no-store", signal: controller.signal })
      .then(readCategories)
      .then(setCategories)
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) setCategoryError(cause instanceof Error ? cause.message : "Categories could not be loaded.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setCategoryLoading(false);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const nextParams = new URLSearchParams(query);
    setSearch(nextParams.get("search") ?? "");
    setCategory(nextParams.get("category") ?? "");
    setMinPrice(nextParams.get("minPrice") ?? "");
    setMaxPrice(nextParams.get("maxPrice") ?? "");
    setMinRating(nextParams.get("minRating") ?? "");
    setFileType(nextParams.get("fileType") ?? "");
    setSort(nextParams.get("sort") ?? "recent");

    const controller = new AbortController();
    setLoading(true);
    setError(null);
    void apiJson(`/products${query ? `?${query}` : ""}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then((value) => {
        const result = readProductList(value);
        if (!result.pagination) throw new Error("The catalogue response did not include pagination.");
        setProducts(result.products);
        setPagination(result.pagination);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Products could not be loaded.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [query, retry]);

  function navigate(values: Record<string, string>, nextPage = 1) {
    const next = new URLSearchParams();
    for (const [key, value] of Object.entries(values)) {
      if (value.trim()) next.set(key, value.trim());
    }
    if (nextPage > 1) next.set("page", String(nextPage));
    router.push(`/explore${next.size ? `?${next.toString()}` : ""}`);
  }

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate({ search, category, minPrice, maxPrice, minRating, fileType, sort });
  }

  const currentFilters = {
    search: params.get("search") ?? "",
    category: params.get("category") ?? "",
    minPrice: params.get("minPrice") ?? "",
    maxPrice: params.get("maxPrice") ?? "",
    minRating: params.get("minRating") ?? "",
    fileType: params.get("fileType") ?? "",
    sort: params.get("sort") ?? "",
  };

  return (
    <main className="page-shell py-12 sm:py-16">
      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">Explore products</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Find the right starting point.</h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">
          Search approved digital products from independent creators and narrow the catalogue to your needs.
        </p>
      </header>

      <form onSubmit={applyFilters} className="mt-8 rounded-2xl border border-border bg-card p-4 sm:p-5">
        <label className="flex h-12 items-center gap-3 rounded-xl border border-input bg-background px-4">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <span className="sr-only">Search products</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} maxLength={100} placeholder="Search products, creators, categories, or tags" className="w-full bg-transparent text-sm outline-none" />
        </label>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
            Category
            <select value={category} onChange={(event) => setCategory(event.target.value)} disabled={categoryLoading} className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground">
              <option value="">All categories</option>
              {categories.map((entry) => <option key={entry._id} value={entry.slug}>{entry.name}</option>)}
            </select>
          </label>
          <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
            File type
            <select value={fileType} onChange={(event) => setFileType(event.target.value)} className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground">
              <option value="">Any file type</option>
              {fileTypes.map((type) => <option key={type} value={type}>{type.toUpperCase()}</option>)}
            </select>
          </label>
          <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
            Minimum rating
            <select value={minRating} onChange={(event) => setMinRating(event.target.value)} className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground">
              <option value="">Any rating</option>
              {[4, 3, 2, 1].map((rating) => <option key={rating} value={String(rating)}>{rating}+ stars</option>)}
            </select>
          </label>
          <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
            Sort by
            <select value={sort} onChange={(event) => setSort(event.target.value)} className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground">
              {sortOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
            Minimum price (BDT)
            <input type="number" min="0" step="0.01" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} className="h-10 w-40 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground" />
          </label>
          <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
            Maximum price (BDT)
            <input type="number" min="0" step="0.01" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} className="h-10 w-40 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground" />
          </label>
          <Button type="submit" className="h-10 rounded-xl"><SlidersHorizontal className="size-4" /> Apply filters</Button>
          <Button type="button" variant="outline" className="h-10 rounded-xl" onClick={() => navigate({}, 1)}>Clear</Button>
        </div>
      </form>

      <RecommendationFinder />

      {categoryError && <p role="status" className="mt-3 text-sm text-destructive">{categoryError}</p>}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {loading ? "Searching the catalogue…" : pagination ? `${pagination.total} products found` : "Catalogue"}
        </p>
        {pagination && pagination.totalPages > 0 && <p className="text-xs text-muted-foreground">Page {pagination.page} of {pagination.totalPages} · {pagination.limit} per page</p>}
      </div>
      {error ? (
        <div role="alert" className="mt-4 rounded-2xl border border-destructive/25 bg-card p-6">
          <p className="font-semibold">Products couldn’t be loaded.</p>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          <Button className="mt-4" variant="outline" onClick={() => setRetry((value) => value + 1)}>Try again</Button>
        </div>
      ) : products.length > 0 ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => <ProductCard key={product._id} product={product} />)}
        </div>
      ) : !loading ? (
        <div className="mt-4 rounded-2xl border border-dashed border-border bg-card p-10 text-center">
          <h2 className="text-lg font-semibold">No products match these filters.</h2>
          <p className="mt-2 text-sm text-muted-foreground">Adjust your search or clear the selected filters.</p>
        </div>
      ) : <div className="mt-4 grid min-h-64 place-items-center rounded-2xl border border-border bg-card text-sm text-muted-foreground">Loading products…</div>}
      {pagination && pagination.totalPages > 1 && (
        <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Product pages">
          <Button variant="outline" disabled={page <= 1 || loading} onClick={() => navigate(currentFilters, page - 1)}>Previous</Button>
          <span className="text-sm text-muted-foreground">Page {page} of {pagination.totalPages}</span>
          <Button variant="outline" disabled={page >= pagination.totalPages || loading} onClick={() => navigate(currentFilters, page + 1)}>Next</Button>
        </nav>
      )}
    </main>
  );
}
