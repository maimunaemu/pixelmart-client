import Link from "next/link";
import { InfoPage } from "@/components/layout/info-page";

export default function ContactPage() {
  return (
    <InfoPage
      eyebrow="Contact"
      title="We’re happy to hear from you."
      description="Questions about a purchase, your account, or selling on PixelMart? Get in touch and tell us how we can help."
    >
      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-foreground">Customer support</h2>
        <p className="mt-2">
          Email us at{" "}
          <a
            href="mailto:hello@pixelmart.example"
            className="font-semibold text-foreground underline decoration-primary underline-offset-4"
          >
            hello@pixelmart.example
          </a>
          . Include your order details when your message is about a purchase.
        </p>
        <p className="mt-4">
          You can also visit our{" "}
          <Link href="/about" className="font-semibold text-foreground underline">
            About page
          </Link>{" "}
          to learn more about the marketplace.
        </p>
      </div>
    </InfoPage>
  );
}
