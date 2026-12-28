import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="page-shell grid min-h-[65vh] place-items-center py-16">
      <div className="max-w-md text-center">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
          404 · Not found
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          This page wandered off.
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          The link may be old or the page may have moved. Let’s find your way
          back.
        </p>
        <Button nativeButton={false} render={<Link href="/" />} className="mt-6">
          Back to PixelMart
        </Button>
      </div>
    </main>
  );
}
