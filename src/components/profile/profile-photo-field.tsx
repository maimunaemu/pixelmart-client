"use client";

import Image from "next/image";
import { useEffect, useState, type ChangeEvent } from "react";
import { toast } from "sonner";
import { uploadImageToImgbb } from "@/lib/imgbb";

type ProfilePhotoFieldProps = {
  imageUrl: string;
  onImageUrlChange: (imageUrl: string) => void;
};

const maxImageSize = 2 * 1024 * 1024;

export function ProfilePhotoField({
  imageUrl,
  onImageUrlChange,
}: ProfilePhotoFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  async function uploadImage(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    input.value = "";
    if (!file.type.toLowerCase().startsWith("image/")) {
      toast.error("Choose an image file.");
      return;
    }
    if (file.size === 0 || file.size > maxImageSize) {
      toast.error("Choose an image that is 2 MB or smaller.");
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPreviewUrl(localPreview);
    setUploading(true);
    try {
      onImageUrlChange(await uploadImageToImgbb(file));
      toast.success("Profile photo uploaded.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "The image could not be uploaded.",
      );
    } finally {
      setPreviewUrl(null);
      setUploading(false);
    }
  }

  return (
    <div className="grid gap-3">
      <label className="grid gap-2 text-sm font-medium">
        Profile photo URL
        <input
          type="url"
          value={imageUrl}
          onChange={(event) => onImageUrlChange(event.target.value)}
          placeholder="https://example.com/photo.jpg"
          disabled={uploading}
          className="h-11 rounded-xl border border-input bg-background px-4 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:opacity-60"
        />
      </label>
      <div className="flex items-center gap-4">
        {previewUrl || imageUrl ? (
          <Image
            src={previewUrl ?? imageUrl}
            alt="Profile photo preview"
            width={56}
            height={56}
            unoptimized
            className="size-14 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="grid size-14 shrink-0 place-items-center rounded-full bg-muted text-xs text-muted-foreground"
          >
            Preview
          </span>
        )}
        <label className="flex min-h-11 flex-1 cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-border px-4 py-2 text-xs font-medium text-muted-foreground transition hover:border-primary hover:text-foreground has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60">
          <span>{uploading ? "Uploading image…" : "Or upload an image (max 2 MB)"}</span>
          <input
            type="file"
            accept="image/*"
            disabled={uploading}
            onChange={uploadImage}
            className="sr-only"
          />
          <span className="shrink-0 text-primary">
            {uploading ? "Please wait…" : "Choose file"}
          </span>
        </label>
      </div>
    </div>
  );
}
