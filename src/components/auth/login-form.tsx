"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { AuthFrame } from "@/components/auth/auth-frame";
import { authClient } from "@/lib/auth-client";
import { dashboardPath, getRole, safeRedirectTo } from "@/lib/auth-utils";
import { toast } from "sonner";
import { AuthLoading } from "./auth-loading";

export function LoginForm() {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedPath = searchParams.get("redirectTo");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!sessionPending && session?.user) {
      router.replace(safeRedirectTo(requestedPath, getRole(session.user)));
    }
  }, [requestedPath, router, session, sessionPending]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);

    try {
      const result = await authClient.signIn.email({ email, password });
      if (result.error) {
        toast.error(result.error.message || "Email or password is incorrect.");
        return;
      }

      toast.success("Welcome back.");
      router.replace(
        `/auth/complete?redirectTo=${encodeURIComponent(requestedPath ?? "")}`,
      );
    } catch {
      toast.error("We couldn’t sign you in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function signInWithGoogle() {
    setSubmitting(true);
    const callback = new URL("/auth/complete", window.location.origin);
    callback.searchParams.set("redirectTo", requestedPath ?? "");

    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: callback.toString(),
      });

      if (result.error) {
        toast.error(result.error.message || "Google sign-in is unavailable.");
        setSubmitting(false);
      }
    } catch {
      toast.error("Google sign-in could not be started.");
      setSubmitting(false);
    }
  }

  if (sessionPending || session?.user) {
    return <AuthLoading />;
  }

  return (
    <AuthFrame
      eyebrow="Welcome back"
      title="Sign in to your account"
      description="Pick up where you left off and get back to making."
      footer={
        <>
          New to PixelMart?{" "}
          <Link
            href={`/register${requestedPath ? `?redirectTo=${encodeURIComponent(requestedPath)}` : ""}`}
            className="font-semibold text-foreground underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form className="grid gap-5" onSubmit={submit}>
        <label className="grid gap-2 text-sm font-medium">
          Email address
          <input
            required
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="h-12 rounded-xl border border-input bg-background px-4 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
          />
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Password
          <input
            required
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Your password"
            className="h-12 rounded-xl border border-input bg-background px-4 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
          />
        </label>

        <Button type="submit" size="lg" disabled={submitting} className="h-12 w-full rounded-xl">
          {submitting ? "Signing you in…" : "Sign in"}
        </Button>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          or continue with
          <span className="h-px flex-1 bg-border" />
        </div>

        <Button
          type="button"
          variant="outline"
          size="lg"
          disabled={submitting}
          onClick={signInWithGoogle}
          className="h-12 w-full rounded-xl"
        >
          <span className="mr-2 font-bold text-primary">G</span>
          Continue with Google
        </Button>
      </form>
    </AuthFrame>
  );
}
