"use client";

import { useState, type FormEvent } from "react";
import { Sparkles } from "lucide-react";
import { ProductCard } from "@/components/products/product-card";
import { Button } from "@/components/ui/button";
import { apiJson, readRecord } from "@/lib/api";
import { parseProduct, type Product } from "@/lib/marketplace";

type Recommendation = { product: Product; reason: string };
type RecommendationResponse = { recommendations: Recommendation[]; notice: string | null };

function readRecommendations(value: unknown): RecommendationResponse {
  const root = readRecord(value);
  if (!Array.isArray(root.recommendations) || root.recommendations.length > 6) {
    throw new Error("The recommendation response was invalid.");
  }
  const recommendations = root.recommendations.map((item) => {
    const entry = readRecord(item, "Recommendation");
    if (typeof entry.reason !== "string") {
      throw new Error("A recommendation reason was missing.");
    }
    return { product: parseProduct(entry.product), reason: entry.reason };
  });
  return {
    recommendations,
    notice: typeof root.notice === "string" ? root.notice : null,
  };
}

export function RecommendationFinder() {
  const [query, setQuery] = useState("");
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const request = query.trim();
    if (!request) {
      setError("Describe what you’re looking for.");
      return;
    }
    if (request.length > 500) {
      setError("Keep your request to 500 characters or fewer.");
      return;
    }
    setLoading(true);
    setError(null);
    setNotice(null);
    setSubmitted(true);
    try {
      const payload = await apiJson("/recommendations", {
        method: "POST",
        body: JSON.stringify({ query: request }),
      });
      const result = readRecommendations(payload);
      setRecommendations(result.recommendations);
      setNotice(result.notice);
    } catch (cause) {
      setRecommendations([]);
      setNotice(null);
      setError(cause instanceof Error ? cause.message : "Recommendations could not be generated.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mt-7 rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/5 via-background to-accent/50 p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground"><Sparkles className="size-5" /></span>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">Personalized discovery</p>
          <h2 className="mt-1 text-xl font-semibold">Tell us what you’re making.</h2>
          <p className="mt-1 text-sm text-muted-foreground">Gemini matches your request to approved products in the PixelMart catalogue.</p>
        </div>
      </div>
      <form onSubmit={submit} className="mt-4 flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="recommendation-query">Describe what you need</label>
        <input
          id="recommendation-query"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          maxLength={500}
          placeholder="e.g. a calm portfolio kit for a freelance illustrator"
          className="h-11 min-w-0 flex-1 rounded-xl border border-input bg-background px-4 text-sm outline-none focus:border-primary"
        />
        <Button type="submit" disabled={loading} className="h-11 rounded-xl">
          <Sparkles className="size-4" /> {loading ? "Finding matches…" : "Recommend products"}
        </Button>
      </form>
      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
      {notice && <p role="status" className="mt-3 rounded-xl border border-accent-foreground/15 bg-accent/40 px-4 py-3 text-sm text-foreground">{notice}</p>}
      {submitted && !loading && !error && !notice && recommendations.length === 0 && (
        <p className="mt-4 text-sm text-muted-foreground">No approved products matched this request. Try a different description.</p>
      )}
      {recommendations.length > 0 && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recommendations.map(({ product, reason }) => (
            <div key={product._id} className="grid content-start gap-2">
              <ProductCard product={product} />
              <p className="px-1 text-xs leading-5 text-muted-foreground">{reason}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
