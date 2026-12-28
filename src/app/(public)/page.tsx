"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Check, Layers3, Palette, Search, Sparkles } from "lucide-react";
import { ProductCard } from "@/components/products/product-card";
import { apiJson, money } from "@/lib/api";
import {
  readCategories,
  readCreatorList,
  readProductList,
  readProductReviews,
  type Category,
  type Creator,
  type Product,
} from "@/lib/marketplace";

type Review = ReturnType<typeof readProductReviews>[number];

const categoryIcons = [Layers3, Sparkles, Palette];
const highlights = [
  "Independent creators, not anonymous catalogs",
  "Clear product details before you purchase",
  "One-time purchases with instant access",
];

function SectionError({ message }: { message?: string }) {
  if (!message) return null;
  return <p role="status" className="mt-4 text-sm text-destructive">{message}</p>;
}

function ProductSection({
  eyebrow,
  title,
  products,
  error,
  limit = 4,
}: {
  eyebrow: string;
  title: string;
  products: Product[];
  error?: string;
  limit?: number;
}) {
  return (
    <section className="page-shell py-14 sm:py-18">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">{eyebrow}</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
        </div>
        <Link href="/explore" className="inline-flex items-center gap-2 text-sm font-semibold hover:text-primary">
          See all products <ArrowUpRight className="size-4" />
        </Link>
      </div>
      <SectionError message={error} />
      {products.length > 0 ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.slice(0, limit).map((product) => <ProductCard key={product._id} product={product} />)}
        </div>
      ) : !error ? (
        <p className="mt-8 rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
          Products will appear here as creators publish them.
        </p>
      ) : null}
    </section>
  );
}

export default function HomePage() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [trending, setTrending] = useState<Product[]>([]);
  const [recent, setRecent] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [creators, setCreators] = useState<Creator[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    async function load<T>(
      key: string,
      path: string,
      parse: (value: unknown) => T,
      save: (value: T) => void,
    ) {
      try {
        const value = await apiJson(path, { signal: controller.signal, cache: "no-store" });
        save(parse(value));
      } catch (error) {
        if (controller.signal.aborted) return;
        setErrors((current) => ({
          ...current,
          [key]: error instanceof Error ? error.message : "This section could not be loaded.",
        }));
      }
    }

    void Promise.all([
      load("featured", "/products/featured", (value) => readProductList(value).products, setFeatured),
      load("trending", "/products/trending", (value) => readProductList(value).products, setTrending),
      load("recent", "/products/recent", (value) => readProductList(value).products, setRecent),
      load("categories", "/categories", readCategories, setCategories),
      load("creators", "/products/featured-creators", readCreatorList, setCreators),
      load("reviews", "/reviews?limit=4", readProductReviews, setReviews),
    ]).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, []);

  const heroProduct = featured[0];
  return (
    <div>
      <section className="relative isolate overflow-hidden border-b border-border bg-gradient-to-br from-primary/8 via-background to-accent/40">
        <div aria-hidden className="hero-orbit"><span className="hero-orbit__marker" /></div>
        <div className="page-shell relative z-10 grid min-h-[38rem] items-center gap-12 py-16 lg:grid-cols-[1fr_0.88fr] lg:py-20">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.13em] text-muted-foreground">
              <span className="size-2 rounded-full bg-primary" /> A marketplace made by makers
            </p>
            <h1 className="max-w-3xl text-5xl font-semibold leading-[1.04] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
              Make your next idea <span className="block text-primary">feel possible.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
              Find thoughtful templates, tools, and digital assets made by independent creators. Less busywork, more good work.
            </p>
            <form action="/explore" className="mt-8 flex max-w-xl flex-col gap-2 rounded-2xl border border-border bg-card p-2 shadow-[0_12px_36px_-24px_rgba(16,35,63,0.28)] sm:flex-row sm:items-center">
              <label className="flex min-h-12 flex-1 items-center gap-3 px-3">
                <Search className="size-5 shrink-0 text-muted-foreground" />
                <span className="sr-only">Search digital products</span>
                <input type="search" name="search" maxLength={100} placeholder="Search digital products" className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
              </label>
              <button type="submit" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
                Find something good <ArrowRight className="size-4" />
              </button>
            </form>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-muted-foreground">
              <span>Templates</span><span className="size-1 rounded-full bg-border" />
              <span>UI kits</span><span className="size-1 rounded-full bg-border" />
              <span>Illustrations</span><span className="size-1 rounded-full bg-border" />
              <span>Source code</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[34rem]">
            <div className="relative aspect-[1.04/1] overflow-hidden rounded-[2rem] border border-primary/20 bg-card/85 p-5 shadow-[0_35px_80px_-60px_rgba(168,30,97,0.28)] backdrop-blur-md sm:p-7">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Featured from the catalogue</p>
                  <p className="mt-1 text-sm font-semibold">Useful things, made well</p>
                </div>
                <span className="grid size-10 place-items-center rounded-full bg-card"><ArrowUpRight className="size-4" /></span>
              </div>
              {heroProduct ? (
                <Link href={`/products/${encodeURIComponent(heroProduct._id)}`} className="absolute inset-x-5 bottom-5 top-24 overflow-hidden rounded-[1.4rem] bg-strong-surface sm:inset-x-7 sm:bottom-7 sm:top-28">
                  <Image src={heroProduct.thumbnail} alt={heroProduct.name} fill unoptimized sizes="(max-width: 1024px) 90vw, 35vw" className="object-cover opacity-75" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-7">
                    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-white/75">{heroProduct.categoryName} · {heroProduct.fileType}</p>
                    <h2 className="mt-2 max-w-md text-2xl font-semibold leading-tight sm:text-3xl">{heroProduct.name}</h2>
                    <p className="mt-3 line-clamp-2 text-sm text-white/75">{heroProduct.shortDescription}</p>
                    <p className="mt-4 text-sm font-semibold">{money(heroProduct.discountPrice ?? heroProduct.price)}</p>
                  </div>
                </Link>
              ) : (
                <div className="absolute inset-x-5 bottom-5 top-24 grid place-items-center rounded-[1.4rem] border border-dashed border-border bg-card text-center sm:inset-x-7 sm:bottom-7 sm:top-28">
                  <p className="max-w-xs px-5 text-sm text-muted-foreground">
                    {loading ? "Loading the featured catalogue…" : errors.featured ?? "Featured products will appear here."}
                  </p>
                </div>
              )}
            </div>
            <div className="absolute -bottom-5 -left-3 hidden items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm sm:flex">
              <span className="grid size-9 place-items-center rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"><Check className="size-4" /></span>
              <div><p className="text-xs font-semibold">A good find</p><p className="text-[11px] text-muted-foreground">Ready when you are</p></div>
            </div>
          </div>
        </div>
      </section>

      <section className="page-shell py-16 sm:py-20">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">Browse your way</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Start with a spark.</h2>
          </div>
          <Link href="/explore" className="inline-flex items-center gap-2 text-sm font-semibold hover:text-primary">Browse all categories <ArrowUpRight className="size-4" /></Link>
        </div>
        <SectionError message={errors.categories} />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {categories.map((category, index) => {
            const Icon = categoryIcons[index % categoryIcons.length];
            return (
              <Link key={category._id} href={`/explore?category=${encodeURIComponent(category.slug)}`} className="group motion-card flex min-h-48 h-full flex-col justify-between rounded-2xl border border-border bg-card p-6">
                <div className="flex items-start justify-between">
                  <span className="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground"><Icon className="size-5" /></span>
                  <span className="text-xs font-semibold text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
                </div>
                <div className="mt-7 flex items-end justify-between gap-4">
                  <div><h3 className="text-lg font-semibold">{category.name}</h3><p className="mt-1 text-sm text-muted-foreground">{category.description ?? "Explore creator-made digital goods."}</p></div>
                  <ArrowUpRight className="size-5 shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
          {!loading && categories.length === 0 && !errors.categories && <p className="text-sm text-muted-foreground">No active categories are available right now.</p>}
        </div>
      </section>

      <ProductSection eyebrow="Picked for the shelf" title="Fresh finds from creators." products={featured} error={errors.featured} limit={6} />
      <section className="border-y border-border bg-gradient-to-r from-primary/5 via-accent/35 to-primary/5">
        <div className="page-shell grid gap-8 py-12 md:grid-cols-[0.8fr_1.2fr] md:items-center md:py-16">
          <div><p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">Made for thoughtful work</p><h2 className="mt-3 max-w-md text-3xl font-semibold leading-tight tracking-tight">Useful things. Real people behind them.</h2></div>
          <ul className="grid gap-3 sm:grid-cols-3">
            {highlights.map((highlight) => <li key={highlight} className="flex gap-3 rounded-xl border border-border bg-background p-4 text-sm leading-6"><Check className="mt-1 size-4 shrink-0 text-primary" />{highlight}</li>)}
          </ul>
        </div>
      </section>
      <ProductSection eyebrow="Popular this week" title="Made things people love." products={trending} error={errors.trending} limit={6} />
      <ProductSection eyebrow="Just added" title="New to the marketplace." products={recent} error={errors.recent} />

      <section className="border-y border-border bg-card">
        <div className="page-shell py-14 sm:py-16">
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">Independent creators</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">Meet the people behind the work.</h2>
          <SectionError message={errors.creators} />
          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {creators.map((creator) => (
              <Link key={creator.id} href={`/sellers/${encodeURIComponent(creator.id ?? "")}`} className="motion-card flex min-h-20 items-center gap-4 rounded-2xl border border-border bg-card p-4">
                {creator.image ? <Image src={creator.image} alt="" width={48} height={48} unoptimized className="size-12 rounded-full object-cover" /> : <span className="grid size-12 place-items-center rounded-full bg-accent font-bold text-accent-foreground">{creator.name.charAt(0).toUpperCase()}</span>}
                <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{creator.name}</span><span className="text-xs text-muted-foreground">{creator.publishedProducts ?? 0} published products</span></span>
                <ArrowUpRight className="size-4 shrink-0" />
              </Link>
            ))}
            {!loading && creators.length === 0 && !errors.creators && <p className="text-sm text-muted-foreground">Creator profiles will appear as products are published.</p>}
          </div>
        </div>
      </section>

      <section className="page-shell py-14 sm:py-16">
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">Buyer notes</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight">What buyers say about the work.</h2>
        <SectionError message={errors.reviews} />
        {reviews.length > 0 ? (
          <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {reviews.map((review, index) => (
              <article key={review._id ?? `${review.reviewerName}-${index}`} className="motion-card flex h-full min-h-48 flex-col rounded-2xl border border-border bg-card p-5">
                <div className="flex items-center gap-1 text-primary" aria-label={`${review.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }, (_, star) => <span key={star} aria-hidden>{star < review.rating ? "★" : "☆"}</span>)}
                </div>
                <p className="mt-3 flex-1 text-sm leading-6">“{review.comment}”</p>
                <p className="mt-5 text-xs font-semibold text-muted-foreground">{review.reviewerName}</p>
                {review.productId && review.productName && (
                  <Link href={`/products/${encodeURIComponent(review.productId)}`} className="mt-2 block truncate text-xs font-semibold text-primary hover:underline">
                    {review.productName}
                  </Link>
                )}
              </article>
            ))}
          </div>
        ) : !errors.reviews ? <p className="mt-6 text-sm text-muted-foreground">Verified buyer reviews will appear here.</p> : null}
      </section>
    </div>
  );
}
