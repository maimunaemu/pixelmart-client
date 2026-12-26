import { Suspense } from "react";
import { AuthLoading } from "@/components/auth/auth-loading";
import { PostAuthRedirect } from "@/components/auth/post-auth-redirect";

export default function AuthCompletePage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <PostAuthRedirect />
    </Suspense>
  );
}
