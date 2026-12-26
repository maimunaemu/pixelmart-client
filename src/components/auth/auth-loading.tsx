export function AuthLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="page-shell grid min-h-[26rem] place-items-center py-16"
    >
      <div className="flex items-center gap-3 text-sm font-medium text-muted-foreground">
        <span className="size-5 animate-spin rounded-full border-2 border-primary/25 border-t-primary" />
        Checking your account…
      </div>
    </div>
  );
}
