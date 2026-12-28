"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthLoading } from "@/components/auth/auth-loading";
import { authClient } from "@/lib/auth-client";
import { dashboardPath, getRole } from "@/lib/auth-utils";

export default function ProfilePage() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace("/login?redirectTo=%2Fprofile");
      return;
    }
    router.replace(`${dashboardPath(getRole(session.user))}/profile`);
  }, [isPending, router, session]);

  return <AuthLoading />;
}
