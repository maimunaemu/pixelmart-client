"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ShoppingBag, Star } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiJson, displayDate, isRecord, money, readPagination, readRecord, readRecords, type Pagination } from "@/lib/api";
import { addToCart } from "@/lib/cart";
import { getRole } from "@/lib/auth-utils";
import { readProductReviews, parseProduct, type Product } from "@/lib/marketplace";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type Review = ReturnType<typeof readProductReviews>[number];
type Creator = { name: string; image?: string | null; bio?: string | null };
type OwnReview = { id: string; rating: number; comment: string };

function readProductDetail(value: unknown): {
  product: Product;
  creator: Creator | null;
} {
  const root = readRecord(value);
  const product = parseProduct(root.product);
  const creatorValue = isRecord(root.creator) ? root.creator : null;
  const creator =
    creatorValue && typeof creatorValue.name === "string"
      ? {
          name: creatorValue.name,
          image: typeof creatorValue.image === "string" ? creatorValue.image : null,
          bio: typeof creatorValue.bio === "string" ? creatorValue.bio : null,
        }
      : null;
  return {
    product,
    creator,
  };
}

export function ProductDetail({ productId }: { productId: string }) {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [creator, setCreator] = useState<Creator | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewPagination, setReviewPagination] = useState<Pagination | null>(null);
  const [reviewPage, setReviewPage] = useState(1);
  const [loadedReviewRequest, setLoadedReviewRequest] = useState("");
  const [reviewRequestError, setReviewRequestError] = useState<{ key: string; message: string } | null>(null);
  const [ownReview, setOwnReview] = useState<OwnReview | null>(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loadedProductRequest, setLoadedProductRequest] = useState("");
  const [productRequestError, setProductRequestError] = useState<{ key: string; message: string } | null>(null);
  const [savingReview, setSavingReview] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const productRequestKey = `${productId}:${reloadKey}`;
  const reviewRequestKey = `${productId}:${reviewPage}:${reloadKey}`;
  const loading = loadedProductRequest !== productRequestKey;
  const error = productRequestError?.key === productRequestKey ? productRequestError.message : null;
  const reviewsLoading =
    loadedReviewRequest !== reviewRequestKey &&
    reviewRequestError?.key !== reviewRequestKey;
  const reviewsError =
    reviewRequestError?.key === reviewRequestKey ? reviewRequestError.message : null;

  useEffect(() => {
    const controller = new AbortController();
    void apiJson(`/products/${encodeURIComponent(productId)}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(readProductDetail)
      .then((result) => {
        setProduct(result.product);
        setCreator(result.creator);
        setSelectedImage(result.product.thumbnail);
        setProductRequestError(null);
        setLoadedProductRequest(productRequestKey);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setProductRequestError({
            key: productRequestKey,
            message: cause instanceof Error ? cause.message : "Product details could not be loaded.",
          });
          setLoadedProductRequest(productRequestKey);
        }
      })
    return () => controller.abort();
  }, [productId, productRequestKey]);

  useEffect(() => {
    const controller = new AbortController();
    void apiJson(`/reviews/product/${encodeURIComponent(productId)}?page=${reviewPage}&limit=10`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then((value) => {
        setReviews(readProductReviews(value));
        setReviewPagination(readPagination(value));
        setReviewRequestError(null);
        setLoadedReviewRequest(reviewRequestKey);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setReviewRequestError({
            key: reviewRequestKey,
            message: cause instanceof Error ? cause.message : "Product reviews could not be loaded.",
          });
          setLoadedReviewRequest(reviewRequestKey);
        }
      })
    return () => controller.abort();
  }, [productId, reviewPage, reviewRequestKey]);

  useEffect(() => {
    if (sessionPending || !session?.user || getRole(session.user) !== "buyer") return;
    const controller = new AbortController();
    void apiJson("/dashboard/buyer/reviews?page=1&limit=100", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then((value) => readRecords(value, "reviews"))
      .then((items) => {
        const found = items.find((item) => item.productId === productId);
        if (found && typeof found._id === "string" && typeof found.rating === "number" && typeof found.comment === "string") {
          setOwnReview({ id: found._id, rating: found.rating, comment: found.comment });
          setRating(found.rating);
          setComment(found.comment);
        } else {
          setOwnReview(null);
        }
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          toast.error(cause instanceof Error ? cause.message : "Your existing review could not be checked.");
        }
      });
    return () => controller.abort();
  }, [productId, session, sessionPending, reloadKey]);

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingReview(true);
    try {
      await apiJson(ownReview ? `/reviews/${encodeURIComponent(ownReview.id)}` : "/reviews", {
        method: ownReview ? "PATCH" : "POST",
        body: JSON.stringify({ productId, rating, comment: comment.trim() }),
      });
      toast.success(ownReview ? "Your review was updated." : "Your review was submitted.");
      setReviewPage(1);
      setReloadKey((value) => value + 1);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Your review could not be saved.");
    } finally {
      setSavingReview(false);
    }
  }

  async function deleteReview() {
    if (!ownReview) return;
    try {
      await apiJson(`/reviews/${encodeURIComponent(ownReview.id)}`, { method: "DELETE" });
      setOwnReview(null);
      setComment("");
      setRating(5);
      setReviewPage(1);
      setReloadKey((value) => value + 1);
      toast.success("Your review was deleted.");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Your review could not be deleted.");
    }
  }

  function addProduct(buyNow: boolean) {
    if (!product) return;
    try {
      addToCart(product._id);
      toast.success("Added to your cart.");
      router.push(buyNow ? "/checkout" : "/cart");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Your cart could not be updated.");
    }
  }

  if (loading && !product) {
    return <main className="page-shell grid min-h-[65vh] place-items-center text-sm text-muted-foreground">Loading product…</main>;
  }
  if (error || !product) {
    return (
      <main className="page-shell py-16">
        <div role="alert" className="rounded-2xl border border-destructive/25 bg-card p-7">
          <h1 className="text-xl font-semibold">Product unavailable</h1>
          <p className="mt-2 text-sm text-muted-foreground">{error ?? "This product could not be found."}</p>
          <Link href="/explore" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary">Back to products <ArrowLeft className="size-4" /></Link>
        </div>
      </main>
    );
  }

  const role = session?.user ? getRole(session.user) : null;
  const isSellerOwnProduct = Boolean(session?.user && String(session.user.id) === product.sellerId);
  const finalPrice = product.discountPrice ?? product.price;
  const gallery = [product.thumbnail, ...product.previewImages].filter((image, index, list) => list.indexOf(image) === index);

  return (
    <main className="page-shell py-10 sm:py-14">
      <Link href="/explore" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Back to catalogue</Link>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border bg-muted">
            <Image src={selectedImage || product.thumbnail} alt={product.name} fill unoptimized sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover" />
          </div>
          {gallery.length > 1 && <div className="mt-3 flex gap-3 overflow-x-auto">{gallery.map((image, index) => <button key={`${image}-${index}`} type="button" aria-label={`View product image ${index + 1}`} onClick={() => setSelectedImage(image)} className={`relative size-20 shrink-0 overflow-hidden rounded-xl border ${selectedImage === image ? "border-primary ring-2 ring-primary/20" : "border-border"}`}><Image src={image} alt="" fill unoptimized sizes="80px" className="object-cover" /></button>)}</div>}
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">{product.categoryName} · {product.fileType}</p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{product.name}</h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground">{product.shortDescription}</p>
          <div className="mt-5 flex flex-wrap items-center gap-4 text-sm">
            <span className="inline-flex items-center gap-1"><Star className="size-4 fill-primary text-primary" /> {product.ratingAverage.toFixed(1)} ({product.ratingCount} reviews)</span>
            <span className="text-muted-foreground">{product.totalSales} purchases</span>
          </div>
          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-bold">{money(finalPrice)}</span>
            {product.discountPrice !== null && <span className="text-base text-muted-foreground line-through">{money(product.price)}</span>}
          </div>
          {role === "buyer" || !role ? (
            <div className="mt-6 flex flex-wrap gap-3">
              <Button size="lg" className="rounded-xl" onClick={() => addProduct(false)}><ShoppingBag className="size-4" /> Add to cart</Button>
              <Button size="lg" variant="outline" className="rounded-xl" onClick={() => addProduct(true)}>Buy now <ArrowUpRight className="size-4" /></Button>
            </div>
          ) : <p className="mt-6 rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">Purchases are available to buyer accounts.</p>}
          <div className="mt-7 rounded-2xl border border-border bg-card p-5">
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Made by</p>
            <Link href={`/sellers/${encodeURIComponent(product.sellerId)}`} className="mt-2 inline-flex items-center gap-2 font-semibold hover:text-primary">
              {creator?.image && <Image src={creator.image} alt="" width={32} height={32} unoptimized className="size-8 rounded-full object-cover" />}
              {creator?.name ?? "Independent creator"} <ArrowUpRight className="size-4" />
            </Link>
            {creator?.bio && <p className="mt-3 text-sm leading-6 text-muted-foreground">{creator.bio}</p>}
          </div>
          <div className="mt-7 border-t border-border pt-6">
            <h2 className="text-lg font-semibold">About this product</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">{product.description}</p>
            {product.fileSize ? <p className="mt-4 text-xs text-muted-foreground">Download size: {(product.fileSize / 1024 / 1024).toFixed(2)} MB</p> : null}
            {product.updatedAt && <p className="mt-2 text-xs text-muted-foreground">Last updated {displayDate(product.updatedAt)}</p>}
            {product.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2" aria-label="Product tags">
                {product.tags.map((tag) => <span key={tag} className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">{tag}</span>)}
              </div>
            )}
          </div>
        </div>
      </div>

      <section className="mt-14 border-t border-border pt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">Verified buyer feedback</p><h2 className="mt-2 text-2xl font-semibold">Reviews</h2></div>
          <p className="text-sm text-muted-foreground">{product.ratingCount} total</p>
        </div>
        {reviewsError && <p role="alert" className="mt-4 text-sm text-destructive">{reviewsError}</p>}
        <div className="mt-6 grid gap-4 lg:grid-cols-[0.7fr_1.3fr]">
          <div className="rounded-2xl border border-border bg-card p-5">
            {sessionPending ? <p className="text-sm text-muted-foreground">Checking your account…</p> : !session?.user ? (
              <div><p className="font-semibold">Purchased this product?</p><p className="mt-2 text-sm text-muted-foreground">Sign in to leave a verified buyer review.</p><Link href={`/login?redirectTo=${encodeURIComponent(`/products/${productId}`)}`} className="mt-4 inline-flex text-sm font-semibold text-primary">Sign in <ArrowUpRight className="ml-1 size-4" /></Link></div>
            ) : role !== "buyer" ? <p className="text-sm text-muted-foreground">Reviews can be submitted by buyer accounts after purchase.</p> : isSellerOwnProduct ? <p className="text-sm text-muted-foreground">You can’t review your own product.</p> : (
              <form onSubmit={submitReview} className="grid gap-3">
                <h3 className="font-semibold">{ownReview ? "Update your review" : "Write a review"}</h3>
                <label className="grid gap-1 text-xs font-semibold text-muted-foreground">Rating
                  <select value={rating} onChange={(event) => setRating(Number(event.target.value))} className="h-10 rounded-xl border border-input bg-background px-3 text-sm text-foreground">{[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} stars</option>)}</select>
                </label>
                <label className="grid gap-1 text-xs font-semibold text-muted-foreground">Your feedback
                  <textarea required minLength={1} maxLength={2000} rows={4} value={comment} onChange={(event) => setComment(event.target.value)} className="rounded-xl border border-input bg-background p-3 text-sm font-normal text-foreground" />
                </label>
                <Button type="submit" disabled={savingReview}>{savingReview ? "Saving…" : ownReview ? "Update review" : "Submit review"}</Button>
                {ownReview && <Button type="button" variant="outline" onClick={() => void deleteReview()}>Delete my review</Button>}
                <p className="text-xs leading-5 text-muted-foreground">Only paid buyers can submit a review. The purchase is verified by PixelMart.</p>
              </form>
            )}
          </div>
          <div className="grid content-start gap-3">
            {reviewsLoading && <p className="text-sm text-muted-foreground">Loading reviews…</p>}
            {reviews.map((review, index) => (
              <article key={review._id ?? `${review.reviewerName}-${index}`} className="rounded-2xl border border-border bg-background p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">{review.reviewerName}</p>
                  <span className="inline-flex items-center gap-1 text-sm"><Star className="size-3.5 fill-primary text-primary" />{review.rating} · {displayDate(review.createdAt)}</span>
                </div>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{review.comment}</p>
              </article>
            ))}
            {!reviewsLoading && !reviewsError && reviews.length === 0 && <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">No reviews have been submitted yet.</p>}
            {reviewPagination && reviewPagination.totalPages > 1 && (
              <nav className="mt-2 flex items-center justify-center gap-3" aria-label="Review pages">
                <Button variant="outline" size="sm" disabled={reviewPage <= 1 || reviewsLoading} onClick={() => setReviewPage((value) => value - 1)}>Previous</Button>
                <span className="text-xs text-muted-foreground">Page {reviewPage} of {reviewPagination.totalPages}</span>
                <Button variant="outline" size="sm" disabled={reviewPage >= reviewPagination.totalPages || reviewsLoading} onClick={() => setReviewPage((value) => value + 1)}>Next</Button>
              </nav>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
