export default function Loading() {
  return (
    <main className="page-shell grid min-h-[60vh] place-items-center py-16">
      <div role="status" className="flex items-center gap-3 text-sm text-muted-foreground">
        <span className="size-5 animate-spin rounded-full border-2 border-primary/25 border-t-primary" />
        Loading PixelMart…
      </div>
    </main>
  );
}
