import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { InfoPage } from "@/components/layout/info-page";

const benefits = [
  "Share digital products with a community that values good work.",
  "Keep your creator profile and product details in one place.",
  "Get clear review before products are published.",
];

export default function BecomeASellerPage() {
  return (
    <InfoPage
      eyebrow="For creators"
      title="Make a living from the work you love."
      description="PixelMart is being built to help independent creators share useful digital products with people who need them."
    >
      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-foreground">A creator-first marketplace</h2>
        <ul className="mt-5 grid gap-3">
          {benefits.map((benefit) => (
            <li key={benefit} className="flex gap-3">
              <Check className="mt-1 size-4 shrink-0 text-primary" />
              <span>{benefit}</span>
            </li>
          ))}
        </ul>
        <Link
          href="/login?redirectTo=%2Fbecome-a-seller"
          className="mt-7 inline-flex h-11 items-center gap-2 rounded-xl bg-foreground px-5 text-sm font-semibold text-background transition-colors hover:bg-foreground/90"
        >
          Sign in to get started
          <ArrowUpRight className="size-4" />
        </Link>
      </div>
    </InfoPage>
  );
}
