import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
  return (
    <section className="page-shell grid min-h-[60vh] place-items-center py-16">
      <div className="max-w-lg rounded-3xl border border-border bg-card p-8 text-center sm:p-12">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
          Account access
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">
          This space isn’t available to your account.
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Your account may not have permission for this page, or it may be
          blocked. If you think this is a mistake, contact the PixelMart team.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button nativeButton={false} render={<Link href="/" />} variant="outline">
            Back home
          </Button>
          <Button nativeButton={false} render={<Link href="/profile" />}>View profile</Button>
        </div>
      </div>
    </section>
  );
}
