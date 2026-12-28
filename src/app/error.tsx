"use client";

import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="page-shell grid min-h-[65vh] place-items-center py-16">
      <div className="max-w-md text-center">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
          Something went wrong
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          Let’s give that another try.
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          This page hit an unexpected error. You can retry or head back to the
          PixelMart home page.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button onClick={reset}>Try again</Button>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}
