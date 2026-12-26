import Link from "next/link";
import { InfoPage } from "@/components/layout/info-page";

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q, category } = await searchParams;

  return (
    <InfoPage
      eyebrow="Explore products"
      title="Find the right starting point."
      description="Search templates, interface kits, illustrations, and other digital resources from independent creators."
    >
      <form
        action="/explore"
        className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3 sm:flex-row"
      >
        <input
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search digital products"
          className="h-12 flex-1 rounded-xl bg-background px-4 text-sm outline-none focus:ring-2 focus:ring-primary/20"
        />
        <button
          type="submit"
          className="h-12 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Search
        </button>
      </form>
      <div className="rounded-2xl border border-dashed border-border bg-card p-7 text-center">
        <h2 className="text-lg font-semibold">The catalogue is coming together.</h2>
        <p className="mx-auto mt-2 max-w-xl">
          {q || category
            ? `We’ll show matching products for ${[q, category].filter(Boolean).join(" · ")} here as soon as the catalogue is connected.`
            : "Product discovery will appear here once the catalogue API is connected."}
        </p>
        <Link
          href="/"
          className="mt-4 inline-flex text-sm font-semibold text-foreground underline decoration-primary underline-offset-4"
        >
          Back to the home page
        </Link>
      </div>
    </InfoPage>
  );
}
