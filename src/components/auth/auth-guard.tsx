"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AuthLoading } from "@/components/auth/auth-loading";
import { authClient } from "@/lib/auth-client";
import { isBlocked } from "@/lib/auth-utils";

export function AuthGuard({ children }: { children: ReactNode }) {
  const { data: session, isPending } = authClient.useSession();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      const currentPath = `${pathname}${window.location.search}`;
      router.replace(`/login?redirectTo=${encodeURIComponent(currentPath)}`);
      return;
    }

    if (isBlocked(session.user)) {
      router.replace("/unauthorized");
    }
  }, [isPending, pathname, router, session]);

  if (isPending || !session?.user || isBlocked(session.user)) {
    return <AuthLoading />;
  }

  return children;
}
