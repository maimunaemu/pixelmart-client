"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AuthLoading } from "@/components/auth/auth-loading";
import { Button } from "@/components/ui/button";
import { apiJson, isRecord, readRecord } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { getRole } from "@/lib/auth-utils";
import { uploadImageToImgbb } from "@/lib/imgbb";
import { toast } from "sonner";

type Category = { id: string; name: string };
type ProductFields = {
  name: string;
  shortDescription: string;
  description: string;
  categoryId: string;
  thumbnail: string;
  previewImages: string;
  price: string;
  discountPrice: string;
  tags: string;
  fileType: string;
};

const emptyFields: ProductFields = {
  name: "",
  shortDescription: "",
  description: "",
  categoryId: "",
  thumbnail: "",
  previewImages: "",
  price: "",
  discountPrice: "",
  tags: "",
  fileType: "zip",
};

const fileContentTypes: Record<string, string[]> = {
  zip: ["application/zip", "application/x-zip-compressed", "application/octet-stream"],
  pdf: ["application/pdf"],
  png: ["image/png"],
  jpg: ["image/jpeg"],
  jpeg: ["image/jpeg"],
  svg: ["image/svg+xml"],
  mp4: ["video/mp4"],
  txt: ["text/plain"],
};

function readCategories(value: unknown): Category[] {
  if (!isRecord(value) || !Array.isArray(value.categories)) {
    throw new Error("The category response was invalid.");
  }
  return value.categories.map((item) => {
    const category = readRecord(item, "Category");
    if (typeof category._id !== "string" || typeof category.name !== "string") {
      throw new Error("The category response was invalid.");
    }
    return { id: category._id, name: category.name };
  });
}

function loadedFields(value: unknown): ProductFields {
  const root = readRecord(value);
  const product = readRecord(root.product, "Product");
  if (
    typeof product.name !== "string" ||
    typeof product.shortDescription !== "string" ||
    typeof product.description !== "string" ||
    typeof product.categoryId !== "string" ||
    typeof product.thumbnail !== "string" ||
    typeof product.fileType !== "string"
  ) {
    throw new Error("Product details were incomplete.");
  }
  return {
    name: product.name,
    shortDescription: product.shortDescription,
    description: product.description,
    categoryId: product.categoryId,
    thumbnail: product.thumbnail,
    previewImages: Array.isArray(product.previewImages) ? product.previewImages.filter((url): url is string => typeof url === "string").join("\n") : "",
    price: typeof product.price === "number" ? String(product.price) : "",
    discountPrice: typeof product.discountPrice === "number" ? String(product.discountPrice) : "",
    tags: Array.isArray(product.tags) ? product.tags.filter((tag): tag is string => typeof tag === "string").join(", ") : "",
    fileType: product.fileType,
  };
}

function fileTypeFromName(name: string) {
  return name.split(".").pop()?.toLowerCase() ?? "";
}

function defaultContentType(file: File) {
  const type = file.type.toLowerCase();
  return type || (fileTypeFromName(file.name) === "zip" ? "application/zip" : "");
}

function secureImageUrls(value: string) {
  return value.split(/\r?\n/).map((url) => url.trim()).filter(Boolean).map((url) => {
    try {
      if (new URL(url).protocol !== "https:") throw new Error();
    } catch {
      throw new Error("Image URLs must use HTTPS.");
    }
    return url;
  });
}

export function SellerProductForm({ productId }: { productId?: string }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [values, setValues] = useState<ProductFields>(emptyFields);
  const [categories, setCategories] = useState<Category[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [previewFiles, setPreviewFiles] = useState<File[]>([]);
  const [fileAlreadyUploaded, setFileAlreadyUploaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedProductId, setSavedProductId] = useState(productId ?? "");

  useEffect(() => {
    if (!isPending && (!session?.user || getRole(session.user) !== "seller")) {
      router.replace("/unauthorized");
    }
  }, [isPending, router, session]);

  useEffect(() => {
    if (isPending || !session?.user || getRole(session.user) !== "seller") return;
    const controller = new AbortController();
    async function load() {
      try {
        const categoryPayload = await apiJson("/categories", { signal: controller.signal, cache: "no-store" });
        const loadedCategories = readCategories(categoryPayload);
        setCategories(loadedCategories);
        if (productId) {
          const productPayload = await apiJson(`/products/seller/${encodeURIComponent(productId)}`, {
            signal: controller.signal,
            cache: "no-store",
          });
          setValues(loadedFields(productPayload));
          const loadedProduct = readRecord(readRecord(productPayload).product, "Product");
          setFileAlreadyUploaded(typeof loadedProduct.fileSize === "number" && loadedProduct.fileSize > 0);
        } else if (loadedCategories[0]) {
          setValues((current) => ({ ...current, categoryId: loadedCategories[0].id }));
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          toast.error(error instanceof Error ? error.message : "Product details could not be loaded.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [isPending, productId, session]);

  function update<K extends keyof ProductFields>(key: K, value: ProductFields[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!fileAlreadyUploaded && !file) {
      toast.error("Add the digital file before submitting this product.");
      return;
    }
    if (!thumbnailFile && !values.thumbnail.trim()) {
      toast.error("Upload a thumbnail image or provide its HTTPS URL.");
      return;
    }
    let existingPreviewUrls: string[];
    try {
      existingPreviewUrls = secureImageUrls(values.previewImages);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Preview image URLs must use HTTPS.");
      return;
    }
    if (previewFiles.length === 0 && existingPreviewUrls.length === 0) {
      toast.error("Upload at least one preview image or provide an HTTPS URL.");
      return;
    }
    const tags = values.tags.split(",").map((tag) => tag.trim()).filter(Boolean);
    if (tags.length === 0) {
      toast.error("Add at least one product tag.");
      return;
    }
    const price = Number(values.price);
    const discountPrice = values.discountPrice.trim() ? Number(values.discountPrice) : null;
    if (!Number.isFinite(price) || price <= 0 || price > 1000000) {
      toast.error("Enter a regular price greater than zero.");
      return;
    }
    if (discountPrice !== null && (!Number.isFinite(discountPrice) || discountPrice <= 0 || discountPrice >= price)) {
      toast.error("Discount price must be greater than zero and lower than the regular price.");
      return;
    }
    if (file) {
      const extension = fileTypeFromName(file.name);
      const mimeType = defaultContentType(file);
      if (file.size === 0 || file.size > 4 * 1024 * 1024) {
        toast.error("Choose a non-empty digital file no larger than 4 MB.");
        return;
      }
      if (extension !== values.fileType || !fileContentTypes[values.fileType]?.includes(mimeType)) {
        toast.error("The selected file type and its contents must match the declared digital file type.");
        return;
      }
    }

    setSaving(true);
    try {
      const thumbnail = thumbnailFile
        ? await uploadImageToImgbb(thumbnailFile)
        : values.thumbnail.trim();
      const previewImages = [
        ...await Promise.all(previewFiles.map(uploadImageToImgbb)),
        ...existingPreviewUrls,
      ].filter((url, index, list) => list.indexOf(url) === index);
      const fields = {
        ...values,
        name: values.name.trim(),
        shortDescription: values.shortDescription.trim(),
        description: values.description.trim(),
        thumbnail,
        price,
        discountPrice,
        previewImages,
        tags,
      };
      let id = savedProductId;
      if (id) {
        await apiJson(`/products/${encodeURIComponent(id)}`, {
          method: "PATCH",
          body: JSON.stringify(fields),
        });
      } else {
        const result = await apiJson("/products", {
          method: "POST",
          body: JSON.stringify(fields),
        });
        const record = readRecord(result);
        const product = readRecord(record.product, "Created product");
        if (typeof product._id !== "string") {
          throw new Error("The product was created, but its ID was missing from the response.");
        }
        id = product._id;
        setSavedProductId(id);
      }

      if (file) {
        const mimeType = defaultContentType(file);
        await apiJson(`/products/${encodeURIComponent(id)}/file`, {
          method: "PUT",
          headers: {
            "Content-Type": mimeType,
            "X-File-Name": file.name,
          },
          body: file,
        });
        setFileAlreadyUploaded(true);
      }
      toast.success("Product saved and submitted for review.");
      router.push("/dashboard/seller/products");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The product could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  if (isPending || !session?.user || getRole(session.user) !== "seller") return <AuthLoading />;
  if (loading) return <AuthLoading />;

  return (
    <section className="mx-auto max-w-4xl">
      <Link href="/dashboard/seller/products" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Back to products
      </Link>
      <p className="mt-5 text-xs font-bold uppercase tracking-[0.15em] text-primary">Seller workspace</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">{productId ? "Edit product" : "Add a product"}</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Product details and file updates are submitted for approval before they appear publicly.
      </p>

      <form onSubmit={submit} className="mt-7 grid gap-5 rounded-2xl border border-border bg-background p-5 sm:p-8">
        <label className="grid gap-2 text-sm font-medium">
          Product name
          <input required maxLength={120} value={values.name} onChange={(event) => update("name", event.target.value)} className="h-11 rounded-xl border border-input bg-card px-4" />
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Short description
          <input required maxLength={300} value={values.shortDescription} onChange={(event) => update("shortDescription", event.target.value)} className="h-11 rounded-xl border border-input bg-card px-4" />
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Full description
          <textarea required maxLength={10000} rows={6} value={values.description} onChange={(event) => update("description", event.target.value)} className="resize-y rounded-xl border border-input bg-card px-4 py-3" />
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-medium">
            Category
            <select required value={values.categoryId} onChange={(event) => update("categoryId", event.target.value)} className="h-11 rounded-xl border border-input bg-card px-3">
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </label>
          <label className="grid gap-2 text-sm font-medium">
            File type
            <select required value={values.fileType} onChange={(event) => update("fileType", event.target.value)} className="h-11 rounded-xl border border-input bg-card px-3">
              {Object.keys(fileContentTypes).map((type) => <option key={type} value={type}>{type.toUpperCase()}</option>)}
            </select>
          </label>
        </div>
        <label className="grid gap-2 text-sm font-medium">
          Thumbnail image
          <input type="file" accept="image/*" onChange={(event) => setThumbnailFile(event.target.files?.[0] ?? null)} className="rounded-xl border border-dashed border-border bg-card p-3 text-sm" />
          <input type="url" maxLength={2048} value={values.thumbnail} onChange={(event) => update("thumbnail", event.target.value)} placeholder="Existing or alternative HTTPS image URL" className="h-11 rounded-xl border border-input bg-card px-4" />
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Preview images (at least one required)
          <input type="file" accept="image/*" multiple onChange={(event) => setPreviewFiles(Array.from(event.target.files ?? []))} className="rounded-xl border border-dashed border-border bg-card p-3 text-sm" />
          <textarea rows={3} value={values.previewImages} onChange={(event) => update("previewImages", event.target.value)} placeholder="Existing or alternative HTTPS image URLs, one per line" className="resize-y rounded-xl border border-input bg-card px-4 py-3" />
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-medium">
            Price (BDT)
            <input required type="number" min="0.01" max="1000000" step="0.01" value={values.price} onChange={(event) => update("price", event.target.value)} className="h-11 rounded-xl border border-input bg-card px-4" />
          </label>
          <label className="grid gap-2 text-sm font-medium">
            Discount price (optional)
            <input type="number" min="0.01" max="1000000" step="0.01" value={values.discountPrice} onChange={(event) => update("discountPrice", event.target.value)} className="h-11 rounded-xl border border-input bg-card px-4" />
          </label>
        </div>
        <label className="grid gap-2 text-sm font-medium">
          Tags (comma separated)
          <input required value={values.tags} onChange={(event) => update("tags", event.target.value)} placeholder="design, portfolio, template" className="h-11 rounded-xl border border-input bg-card px-4" />
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Private digital file {savedProductId ? "(optional if unchanged)" : ""}
          <input required={!fileAlreadyUploaded} type="file" onChange={(event) => setFile(event.target.files?.[0] ?? null)} className="rounded-xl border border-dashed border-border bg-card p-3 text-sm" />
          <span className="text-xs font-normal text-muted-foreground">Maximum 4 MB. The file stays private until a customer has paid.</span>
        </label>
        <div className="flex flex-wrap justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => router.push("/dashboard/seller/products")}>Cancel</Button>
          <Button type="submit" disabled={saving || categories.length === 0}>
            {saving ? "Saving…" : productId ? "Save changes" : "Submit for approval"}
          </Button>
        </div>
      </form>
    </section>
  );
}
