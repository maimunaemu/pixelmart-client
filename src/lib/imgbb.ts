import { isRecord } from "@/lib/api";

export async function uploadImageToImgbb(file: File): Promise<string> {
  if (!file.type.toLowerCase().startsWith("image/")) {
    throw new Error("Choose an image file.");
  }
  if (file.size === 0 || file.size > 10 * 1024 * 1024) {
    throw new Error("Choose a non-empty image smaller than 10 MB.");
  }
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("Image upload is not configured. Add an imgbb API key.");
  }

  const formData = new FormData();
  formData.append("image", file);
  const response = await fetch(
    `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
    { method: "POST", body: formData },
  );
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("The image service returned an invalid response.");
  }
  const data = isRecord(payload) && isRecord(payload.data) ? payload.data : null;
  if (!response.ok || !data || typeof data.url !== "string") {
    throw new Error("The image could not be uploaded.");
  }
  return data.url;
}
