"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthLoading } from "@/components/auth/auth-loading";
import { authClient } from "@/lib/auth-client";
import { dashboardPath, getRole } from "@/lib/auth-utils";

export default function DashboardRedirect() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isPending && session?.user) {
      router.replace(dashboardPath(getRole(session.user)));
    }
  }, [isPending, router, session]);

  return <AuthLoading />;
}
