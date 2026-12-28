"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Check } from "lucide-react";
import { AuthLoading } from "@/components/auth/auth-loading";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { dashboardPath, getRole } from "@/lib/auth-utils";
import { toast } from "sonner";

type Application = {
  status: "pending" | "approved" | "rejected";
  storeName: string;
  storeDescription: string;
  rejectionReason?: string | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readApplication(value: unknown): Application | null {
  if (!isRecord(value) || !isRecord(value.application)) return null;
  const application = value.application;
  if (
    (application.status !== "pending" &&
      application.status !== "approved" &&
      application.status !== "rejected") ||
    typeof application.storeName !== "string" ||
    typeof application.storeDescription !== "string"
  ) {
    return null;
  }
  return {
    status: application.status,
    storeName: application.storeName,
    storeDescription: application.storeDescription,
    rejectionReason:
      typeof application.rejectionReason === "string"
        ? application.rejectionReason
        : null,
  };
}

function responseMessage(value: unknown, fallback: string) {
  return isRecord(value) && typeof value.message === "string"
    ? value.message
    : fallback;
}

export function SellerApplicationForm() {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const router = useRouter();
  const [application, setApplication] = useState<Application | null>(null);
  const [loadedApplicant, setLoadedApplicant] = useState("");
  const [applicationError, setApplicationError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const buyerId =
    session?.user && getRole(session.user) === "buyer" ? session.user.id : null;
  const loading = Boolean(buyerId && buyerId !== loadedApplicant);

  useEffect(() => {
    if (sessionPending || !buyerId) return;
    const applicantId = buyerId;
    const controller = new AbortController();
    async function loadApplication() {
      try {
        const response = await fetch("/api/seller-applications/mine", {
          cache: "no-store",
          signal: controller.signal,
        });
        const payload: unknown = await response.json();
        if (response.status === 401) {
          router.replace("/login?redirectTo=%2Fbecome-a-seller");
          return;
        }
        if (!response.ok) {
          throw new Error(responseMessage(payload, "Your application could not be loaded."));
        }
        if (!isRecord(payload)) throw new Error("The application response was invalid.");
        const loaded = payload.application === null ? null : readApplication(payload);
        if (payload.application !== null && !loaded) {
          throw new Error("The application response was invalid.");
        }
        setApplication(loaded);
        if (loaded) {
          setStoreName(loaded.storeName);
          setStoreDescription(loaded.storeDescription);
        }
        setApplicationError(null);
      } catch (error) {
        if (controller.signal.aborted) return;
        setApplicationError(error instanceof Error ? error.message : "Your application could not be loaded.");
      } finally {
        if (!controller.signal.aborted) setLoadedApplicant(applicantId);
      }
    }
    void loadApplication();
    return () => controller.abort();
  }, [buyerId, retry, router, sessionPending]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const response = await fetch("/api/seller-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeName: storeName.trim(),
          storeDescription: storeDescription.trim(),
        }),
      });
      const payload: unknown = await response.json();
      const submitted = readApplication(payload);
      if (!response.ok || !submitted) {
        throw new Error(responseMessage(payload, "Your application could not be submitted."));
      }
      setApplication(submitted);
      setApplicationError(null);
      toast.success("Your seller application has been submitted.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Your application could not be submitted.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sessionPending || (session?.user && getRole(session.user) === "buyer" && loading)) {
    return <AuthLoading />;
  }

  if (!session?.user) {
    return (
      <Link
        href="/login?redirectTo=%2Fbecome-a-seller"
        className="mt-7 inline-flex h-11 items-center gap-2 rounded-xl bg-strong-surface px-5 text-sm font-semibold text-strong-surface-foreground transition-colors hover:bg-strong-surface/90"
      >
        Sign in to apply <ArrowUpRight className="size-4" />
      </Link>
    );
  }

  const role = getRole(session.user);
  if (role !== "buyer") {
    return (
      <Link
        href={dashboardPath(role)}
        className="mt-7 inline-flex h-11 items-center gap-2 rounded-xl bg-strong-surface px-5 text-sm font-semibold text-strong-surface-foreground transition-colors hover:bg-strong-surface/90"
      >
        Open your {role} dashboard <ArrowUpRight className="size-4" />
      </Link>
    );
  }

  if (applicationError) {
    return (
      <div role="alert" className="mt-7 rounded-xl border border-destructive/25 bg-destructive/5 p-5 text-sm">
        <p className="font-semibold text-foreground">Your application status could not be loaded.</p>
        <p className="mt-2">{applicationError}</p>
        <Button type="button" variant="outline" className="mt-4" onClick={() => setRetry((value) => value + 1)}>
          Try again
        </Button>
      </div>
    );
  }

  if (application?.status === "pending") {
    return (
      <div className="mt-7 rounded-xl border border-primary/25 bg-primary/5 p-5">
        <p className="font-semibold text-foreground">Application under review</p>
        <p className="mt-2 text-sm leading-6">
          Your application for <strong>{application.storeName}</strong> is pending.
          We’ll update your account when it has been reviewed.
        </p>
      </div>
    );
  }

  if (application?.status === "approved") {
    return (
      <div className="mt-7 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-5">
        <p className="flex items-center gap-2 font-semibold text-foreground">
          <Check className="size-4 text-emerald-600" /> Your seller application was approved
        </p>
        <p className="mt-2 text-sm leading-6">
          Your store, <strong>{application.storeName}</strong>, is ready.
        </p>
        <Link
          href={dashboardPath("seller")}
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:text-primary"
        >
          Open seller dashboard <ArrowUpRight className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-7 grid gap-4">
      {application?.status === "rejected" && (
        <div className="rounded-xl border border-destructive/25 bg-destructive/5 p-4 text-sm">
          <p className="font-semibold text-foreground">Your application needs changes</p>
          {application.rejectionReason && <p className="mt-1">{application.rejectionReason}</p>}
          <p className="mt-1">Update your details and submit again for review.</p>
        </div>
      )}
      <label className="grid gap-2 text-sm font-medium text-foreground">
        Store name
        <input
          required
          minLength={1}
          maxLength={100}
          value={storeName}
          onChange={(event) => setStoreName(event.target.value)}
          className="h-11 rounded-xl border border-input bg-background px-4 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
        />
      </label>
      <label className="grid gap-2 text-sm font-medium text-foreground">
        Tell us about your store
        <textarea
          required
          minLength={1}
          maxLength={2000}
          rows={4}
          value={storeDescription}
          onChange={(event) => setStoreDescription(event.target.value)}
          className="resize-y rounded-xl border border-input bg-background px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
        />
        <span className="text-right text-xs font-normal text-muted-foreground">
          {storeDescription.length}/2000
        </span>
      </label>
      <Button type="submit" disabled={submitting} className="w-fit rounded-xl">
        {submitting ? "Submitting…" : application ? "Resubmit application" : "Apply to become a seller"}
      </Button>
    </form>
  );
}
