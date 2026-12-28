"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { AuthFrame } from "@/components/auth/auth-frame";
import { AuthLoading } from "@/components/auth/auth-loading";
import { authClient } from "@/lib/auth-client";
import { getRole, safeRedirectTo } from "@/lib/auth-utils";
import { uploadImageToImgbb } from "@/lib/imgbb";
import { toast } from "sonner";

export function RegisterForm() {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedPath = searchParams.get("redirectTo");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!sessionPending && session?.user) {
      router.replace(safeRedirectTo(requestedPath, getRole(session.user)));
    }
  }, [requestedPath, router, session, sessionPending]);

  async function uploadImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      setImageUrl(await uploadImageToImgbb(file));
      toast.success("Profile photo uploaded.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "The image could not be uploaded.",
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      toast.error("Use at least 6 characters, including uppercase and lowercase letters.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        image: imageUrl.trim() || undefined,
      });

      if (result.error) {
        toast.error(result.error.message || "Your account could not be created.");
        return;
      }

      toast.success("Your PixelMart account is ready.");
      router.replace(
        `/auth/complete?redirectTo=${encodeURIComponent(requestedPath ?? "")}`,
      );
    } catch {
      toast.error("We couldn’t create your account. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sessionPending || session?.user) {
    return <AuthLoading />;
  }

  return (
    <AuthFrame
      eyebrow="A better place to make"
      title="Create your account"
      description="Join the community and find the tools for your next good idea."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href={`/login${requestedPath ? `?redirectTo=${encodeURIComponent(requestedPath)}` : ""}`}
            className="font-semibold text-foreground underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form className="grid gap-4" onSubmit={submit}>
        <label className="grid gap-2 text-sm font-medium">
          Name
          <input
            required
            maxLength={100}
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Your name"
            className="h-11 rounded-xl border border-input bg-background px-4 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
          />
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Email address
          <input
            required
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="h-11 rounded-xl border border-input bg-background px-4 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
          />
        </label>
        <div className="grid gap-2 text-sm font-medium">
          <label htmlFor="profile-photo">Profile photo URL</label>
          <input
            id="profile-photo"
            type="url"
            value={imageUrl}
            onChange={(event) => setImageUrl(event.target.value)}
            placeholder="https://example.com/photo.jpg"
            className="h-11 rounded-xl border border-input bg-background px-4 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
          />
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-border px-4 py-3 text-xs font-medium text-muted-foreground transition hover:border-primary hover:text-foreground">
            <span>{uploading ? "Uploading image…" : "Or upload a photo with imgbb"}</span>
            <input
              type="file"
              accept="image/*"
              disabled={uploading || submitting}
              onChange={uploadImage}
              className="sr-only"
            />
            <span className="text-primary">{uploading ? "Please wait" : "Choose file"}</span>
          </label>
        </div>
        <label className="grid gap-2 text-sm font-medium">
          Password
          <input
            required
            minLength={6}
            maxLength={128}
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="At least 6 characters"
            className="h-11 rounded-xl border border-input bg-background px-4 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
          />
          <span className="text-xs font-normal text-muted-foreground">
            Include at least one uppercase and one lowercase letter.
          </span>
        </label>
        <Button
          type="submit"
          size="lg"
          disabled={submitting || uploading}
          className="mt-1 h-12 w-full rounded-xl"
        >
          {submitting ? "Creating account…" : "Create account"}
        </Button>
      </form>
    </AuthFrame>
  );
}
