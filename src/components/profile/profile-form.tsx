"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { AuthLoading } from "@/components/auth/auth-loading";
import { isRole, type Role } from "@/lib/auth-utils";
import { notifyProfileAvatarUpdated } from "@/lib/use-profile-avatar";
import { authClient } from "@/lib/auth-client";
import { uploadImageToImgbb } from "@/lib/imgbb";
import { toast } from "sonner";

type Profile = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  phone: string | null;
  bio: string | null;
  role: Role;
  status: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readProfile(value: unknown): Profile | null {
  if (!isRecord(value) || !isRecord(value.user)) return null;
  const user = value.user;

  if (
    typeof user.id !== "string" ||
    typeof user.name !== "string" ||
    typeof user.email !== "string" ||
    !isRole(user.role) ||
    typeof user.status !== "string"
  ) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: typeof user.image === "string" ? user.image : null,
    phone: typeof user.phone === "string" ? user.phone : null,
    bio: typeof user.bio === "string" ? user.bio : null,
    role: user.role,
    status: user.status,
  };
}

function errorMessage(value: unknown, fallback: string) {
  return isRecord(value) && typeof value.message === "string"
    ? value.message
    : fallback;
}

export function ProfileForm() {
  const { refetch: refetchSession } = authClient.useSession();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const router = useRouter();
  const pathname = usePathname();

  async function uploadProfilePhoto(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Choose an image that is 2 MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      setImage(await uploadImageToImgbb(file));
      toast.success("Profile photo uploaded. Press Save changes to apply it.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "The image could not be uploaded.",
      );
    } finally {
      setUploading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    async function loadProfile() {
      try {
        const response = await fetch("/api/profile", {
          cache: "no-store",
          signal: controller.signal,
        });
        const payload: unknown = await response.json();

        if (response.status === 401) {
          router.replace(
            `/login?redirectTo=${encodeURIComponent(`${pathname}${window.location.search}`)}`,
          );
          return;
        }

        const loadedProfile = readProfile(payload);
        if (!response.ok || !loadedProfile) {
          throw new Error(errorMessage(payload, "Your profile could not be loaded."));
        }

        setProfile(loadedProfile);
        setName(loadedProfile.name);
        setImage(loadedProfile.image ?? "");
        setPhone(loadedProfile.phone ?? "");
        setBio(loadedProfile.bio ?? "");
      } catch (error) {
        if (controller.signal.aborted) return;
        toast.error(
          error instanceof Error ? error.message : "Your profile could not be loaded.",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadProfile();
    return () => controller.abort();
  }, [pathname, router]);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          image: image.trim() || null,
          phone: phone.trim() || null,
          bio: bio.trim() || null,
        }),
      });
      const payload: unknown = await response.json();

      if (response.status === 401) {
        router.replace(`/login?redirectTo=${encodeURIComponent(pathname)}`);
        return;
      }

      const updatedProfile = readProfile(payload);
      if (!response.ok || !updatedProfile) {
        throw new Error(errorMessage(payload, "Your changes could not be saved."));
      }

      setProfile(updatedProfile);
      await refetchSession();
      notifyProfileAvatarUpdated(updatedProfile.id, updatedProfile.image);
      toast.success("Profile updated.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Your changes could not be saved.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <AuthLoading />;

  if (!profile) {
    return (
      <section className="page-shell py-16">
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          <h1 className="text-xl font-semibold">Profile unavailable</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Try refreshing the page. If the problem continues, please contact us.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="page-shell py-10 sm:py-14">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">
          Your account
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          Profile settings
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Keep your contact details and public profile up to date.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.7fr_1.3fr]">
        <aside className="rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center gap-4">
            {profile.image ? (
              <Image
                src={profile.image}
                alt=""
                width={56}
                height={56}
                unoptimized
                className="size-14 rounded-full object-cover"
              />
            ) : (
              <span className="grid size-14 place-items-center rounded-full bg-accent text-xl font-bold text-accent-foreground">
                {profile.name.charAt(0).toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate font-semibold">{profile.name}</p>
              <p className="truncate text-sm text-muted-foreground">{profile.email}</p>
            </div>
          </div>
          <div className="mt-6 grid gap-3 border-t border-border pt-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Account role</span>
              <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold capitalize text-accent-foreground">
                {profile.role}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Account status</span>
              <span className="text-xs font-semibold capitalize">{profile.status}</span>
            </div>
          </div>
          <p className="mt-5 text-xs leading-5 text-muted-foreground">
            Your role and account status are managed by PixelMart and cannot be
            changed here.
          </p>
        </aside>

        <form
          onSubmit={saveProfile}
          className="grid gap-5 rounded-2xl border border-border bg-card p-6 sm:p-8"
        >
          <label className="grid gap-2 text-sm font-medium">
            Display name
            <input
              required
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="h-11 rounded-xl border border-input bg-background px-4 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </label>
          <label className="grid gap-2 text-sm font-medium">
            Email address
            <input
              type="email"
              value={profile.email}
              readOnly
              className="h-11 rounded-xl border border-input bg-muted px-4 text-muted-foreground outline-none"
            />
          </label>
          <div className="grid gap-3">
            <div className="flex items-center gap-4">
              {image ? (
                <Image
                  src={image}
                  alt="Profile photo preview"
                  width={56}
                  height={56}
                  unoptimized
                  className="size-14 rounded-full object-cover"
                />
              ) : (
                <span className="grid size-14 place-items-center rounded-full bg-accent text-xl font-bold text-accent-foreground">
                  {name.charAt(0).toUpperCase()}
                </span>
              )}
              <label className="flex min-h-11 flex-1 cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-border px-4 py-2 text-xs font-medium text-muted-foreground transition hover:border-primary hover:text-foreground">
                <span>{uploading ? "Uploading…" : "Upload a profile photo"}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  onChange={uploadProfilePhoto}
                  className="sr-only"
                />
                <span className="shrink-0 text-primary">
                  {uploading ? "Please wait…" : "Choose file"}
                </span>
              </label>
            </div>
            <label className="grid gap-2 text-sm font-medium">
              Profile photo URL
              <input
                type="url"
                value={image}
                onChange={(event) => setImage(event.target.value)}
                placeholder="https://example.com/photo.jpg"
                disabled={uploading}
                className="h-11 rounded-xl border border-input bg-background px-4 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:opacity-60"
              />
            </label>
          </div>
          <label className="grid gap-2 text-sm font-medium">
            Phone
            <input
              type="tel"
              maxLength={32}
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="Your contact number"
              className="h-11 rounded-xl border border-input bg-background px-4 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </label>
          <label className="grid gap-2 text-sm font-medium">
            Bio
            <textarea
              maxLength={500}
              rows={4}
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              placeholder="A few words about you"
              className="resize-y rounded-xl border border-input bg-background px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
            <span className="text-right text-xs font-normal text-muted-foreground">
              {bio.length}/500
            </span>
          </label>
          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={saving || uploading}
              className="min-w-36 rounded-xl"
            >
              {uploading ? "Uploading…" : saving ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
