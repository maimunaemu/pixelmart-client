import { isRecord, readRecord, readRecords } from "@/lib/api";

export type Creator = {
  id?: string;
  name: string;
  image?: string | null;
  bio?: string | null;
  publishedProducts?: number;
};

export type Product = {
  _id: string;
  name: string;
  shortDescription: string;
  description?: string;
  categoryId?: string;
  categoryName: string;
  thumbnail: string;
  previewImages: string[];
  tags: string[];
  price: number;
  discountPrice: number | null;
  fileType: string;
  fileSize?: number;
  ratingAverage: number;
  ratingCount: number;
  totalSales: number;
  sellerId: string;
  status?: string;
  rejectionReason?: string;
  creator?: Creator;
  createdAt?: string;
  updatedAt?: string;
};

export type Category = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
};

function optionalNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function optionalString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function parseProduct(value: unknown): Product {
  const product = readRecord(value, "Product");
  if (
    typeof product._id !== "string" ||
    typeof product.name !== "string" ||
    typeof product.shortDescription !== "string" ||
    typeof product.categoryName !== "string" ||
    typeof product.thumbnail !== "string" ||
    typeof product.sellerId !== "string" ||
    typeof product.fileType !== "string" ||
    typeof product.price !== "number"
  ) {
    throw new Error("The product response was incomplete.");
  }
  const creatorValue = isRecord(product.creator) ? product.creator : undefined;
  const creator = creatorValue && typeof creatorValue.name === "string"
    ? {
        id: typeof creatorValue.id === "string" ? creatorValue.id : undefined,
        name: creatorValue.name,
        image: typeof creatorValue.image === "string" ? creatorValue.image : null,
        bio: typeof creatorValue.bio === "string" ? creatorValue.bio : null,
        publishedProducts: optionalNumber(creatorValue.publishedProducts),
      }
    : undefined;
  return {
    _id: product._id,
    name: product.name,
    shortDescription: product.shortDescription,
    description: optionalString(product.description),
    categoryId: optionalString(product.categoryId),
    categoryName: product.categoryName,
    thumbnail: product.thumbnail,
    previewImages: Array.isArray(product.previewImages)
      ? product.previewImages.filter((image): image is string => typeof image === "string")
      : [],
    tags: Array.isArray(product.tags)
      ? product.tags.filter((tag): tag is string => typeof tag === "string")
      : [],
    price: product.price,
    discountPrice:
      typeof product.discountPrice === "number" ? product.discountPrice : null,
    fileType: product.fileType,
    fileSize: optionalNumber(product.fileSize),
    ratingAverage: optionalNumber(product.ratingAverage),
    ratingCount: optionalNumber(product.ratingCount),
    totalSales: optionalNumber(product.totalSales),
    sellerId: product.sellerId,
    status: optionalString(product.status),
    rejectionReason: optionalString(product.rejectionReason),
    creator,
    createdAt: optionalString(product.createdAt),
    updatedAt: optionalString(product.updatedAt),
  };
}

export function readProductList(value: unknown): {
  products: Product[];
  pagination?: { total: number; page: number; limit: number; totalPages: number };
} {
  const root = readRecord(value);
  const products = readRecords(root, "products").map(parseProduct);
  let pagination: { total: number; page: number; limit: number; totalPages: number } | undefined;
  if (root.pagination !== undefined) {
    const pageInfo = readRecord(root.pagination, "Pagination");
    if (
      typeof pageInfo.total !== "number" ||
      typeof pageInfo.page !== "number" ||
      typeof pageInfo.limit !== "number" ||
      typeof pageInfo.totalPages !== "number"
    ) {
      throw new Error("Pagination data was invalid.");
    }
    pagination = {
      total: pageInfo.total,
      page: pageInfo.page,
      limit: pageInfo.limit,
      totalPages: pageInfo.totalPages,
    };
  }
  return { products, pagination };
}

export function readCategories(value: unknown): Category[] {
  return readRecords(value, "categories").map((item) => {
    if (
      typeof item._id !== "string" ||
      typeof item.name !== "string" ||
      typeof item.slug !== "string"
    ) {
      throw new Error("The category response was incomplete.");
    }
    return {
      _id: item._id,
      name: item.name,
      slug: item.slug,
      description: typeof item.description === "string" ? item.description : undefined,
    };
  });
}

export function readCreatorList(value: unknown): Creator[] {
  const creators = readRecords(value, "creators");
  return creators.map((creator) => {
    if (typeof creator.id !== "string" || typeof creator.name !== "string") {
      throw new Error("The creator response was incomplete.");
    }
    return {
      id: creator.id,
      name: creator.name,
      image: typeof creator.image === "string" ? creator.image : null,
      publishedProducts: optionalNumber(creator.publishedProducts),
    };
  });
}

export function readProductReviews(value: unknown): Array<{
  _id?: string;
  rating: number;
  comment: string;
  reviewerName: string;
  createdAt?: string;
  productId?: string;
  productName?: string;
}> {
  const root = readRecord(value);
  if (!Array.isArray(root.reviews) || !root.reviews.every(isRecord)) {
    throw new Error("The reviews response was invalid.");
  }
  return root.reviews.map((review) => {
    if (typeof review.rating !== "number" || typeof review.comment !== "string") {
      throw new Error("A review in the response was invalid.");
    }
    return {
      _id: typeof review._id === "string" ? review._id : undefined,
      rating: review.rating,
      comment: review.comment,
      reviewerName: typeof review.reviewerName === "string" ? review.reviewerName : "PixelMart buyer",
      createdAt: typeof review.createdAt === "string" ? review.createdAt : undefined,
      productId: typeof review.productId === "string" ? review.productId : undefined,
      productName: typeof review.productName === "string" ? review.productName : undefined,
    };
  });
}
