import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { money } from "@/lib/api";
import type { Product } from "@/lib/marketplace";

export function ProductCard({ product }: { product: Product }) {
  const finalPrice = product.discountPrice ?? product.price;
  return (
    <article className="group motion-card flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex flex-1 flex-col">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          <Image
            src={product.thumbnail}
            alt={product.name}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <span className="absolute left-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide">
            {product.fileType}
          </span>
        </div>
        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">{product.categoryName}</p>
              <h3 className="mt-1 truncate text-base font-semibold">{product.name}</h3>
            </div>
            <p className="shrink-0 text-sm font-bold">{money(finalPrice)}</p>
          </div>
          <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">
            {product.shortDescription}
          </p>
          <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Star className="size-3.5 fill-primary text-primary" />
              {product.ratingAverage.toFixed(1)} ({product.ratingCount})
            </span>
            <span className="truncate">{product.creator?.name ?? "Independent creator"}</span>
          </div>
          <Link
            href={`/products/${encodeURIComponent(product._id)}`}
            className={buttonVariants({ className: "mt-4 w-full" })}
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
