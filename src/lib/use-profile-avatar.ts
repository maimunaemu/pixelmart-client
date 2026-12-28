"use client";

import { useEffect, useState } from "react";
import { isRecord } from "@/lib/api";

const avatarUpdatedEvent = "pixelmart:profile-avatar-updated";

export function notifyProfileAvatarUpdated(userId: string, image: string | null) {
  window.dispatchEvent(
    new CustomEvent(avatarUpdatedEvent, { detail: { userId, image } }),
  );
}

export function useProfileAvatar(
  user: { id: string; image?: string | null } | undefined,
) {
  const userId = user?.id;
  const [updatedAvatar, setUpdatedAvatar] = useState<{
    userId: string;
    image: string | null;
  } | null>(null);

  useEffect(() => {
    if (!userId) return;
    const currentUserId = userId;
    function updateAvatar(event: Event) {
      const detail: unknown = (event as CustomEvent<unknown>).detail;
      if (
        !isRecord(detail) ||
        detail.userId !== currentUserId ||
        (detail.image !== null && typeof detail.image !== "string")
      ) {
        return;
      }
      setUpdatedAvatar({
        userId: currentUserId,
        image: typeof detail.image === "string" ? detail.image : null,
      });
    }
    window.addEventListener(avatarUpdatedEvent, updateAvatar);
    return () => window.removeEventListener(avatarUpdatedEvent, updateAvatar);
  }, [userId]);

  if (updatedAvatar && updatedAvatar.userId === userId) return updatedAvatar.image;
  return user?.image ?? null;
}
