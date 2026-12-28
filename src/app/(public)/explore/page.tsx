import { Suspense } from "react";
import { ExploreCatalog } from "@/components/products/explore-catalog";

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="page-shell grid min-h-[50vh] place-items-center text-sm text-muted-foreground">Loading catalogue…</div>}>
      <ExploreCatalog />
    </Suspense>
  );
}
