import { InfoPage } from "@/components/layout/info-page";

export default function PrivacyPage() {
  return (
    <InfoPage
      eyebrow="Privacy"
      title="Your information should stay yours."
      description="This short overview explains the principles PixelMart follows when handling account and marketplace information."
    >
      <section>
        <h2 className="text-lg font-semibold text-foreground">Information we use</h2>
        <p className="mt-2">
          PixelMart uses the account details you provide to authenticate you,
          maintain your profile, and support marketplace activity. Payment
          details are handled by the payment provider and are not displayed in
          public profile information.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-semibold text-foreground">Your choices</h2>
        <p className="mt-2">
          You can update permitted profile details from your account page.
          Contact support if you have a question about your information or need
          help with an account request.
        </p>
      </section>
      <p className="text-xs">
        This page is a brief project overview and does not replace a complete
        legal privacy notice.
      </p>
    </InfoPage>
  );
}
