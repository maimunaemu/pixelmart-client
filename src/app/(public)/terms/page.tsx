import { InfoPage } from "@/components/layout/info-page";

export default function TermsPage() {
  return (
    <InfoPage
      eyebrow="Terms"
      title="A few basics for using PixelMart."
      description="Using the marketplace means treating creators, customers, and their work with care."
    >
      <section>
        <h2 className="text-lg font-semibold text-foreground">Digital products</h2>
        <p className="mt-2">
          Product descriptions should accurately explain what is included.
          Customers should review the details and permitted use of a product
          before purchasing or downloading it.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-semibold text-foreground">Accounts and conduct</h2>
        <p className="mt-2">
          Keep your account information accurate, protect your sign-in details,
          and do not upload content that you do not have permission to share.
          PixelMart may restrict accounts that violate marketplace rules.
        </p>
      </section>
      <p className="text-xs">
        These project terms are a concise starting point, not a complete legal
        agreement.
      </p>
    </InfoPage>
  );
}
