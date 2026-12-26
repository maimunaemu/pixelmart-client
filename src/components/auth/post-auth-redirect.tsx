"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthLoading } from "@/components/auth/auth-loading";
import { authClient } from "@/lib/auth-client";
import { getRole, safeRedirectTo } from "@/lib/auth-utils";

export function PostAuthRedirect() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedPath = searchParams.get("redirectTo");

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace("/login");
      return;
    }

    router.replace(safeRedirectTo(requestedPath, getRole(session.user)));
  }, [isPending, requestedPath, router, session]);

  return <AuthLoading />;
}
