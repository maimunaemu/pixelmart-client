export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function readRecord(value: unknown, label = "API response"): Record<string, unknown> {
  if (!isRecord(value)) throw new Error(`${label} was invalid.`);
  return value;
}

export function readRecords(
  value: unknown,
  key: string,
  label = "API response",
): Record<string, unknown>[] {
  const record = readRecord(value, label);
  const items = record[key];
  if (!Array.isArray(items) || !items.every(isRecord)) {
    throw new Error(`${label} did not contain a valid ${key} list.`);
  }
  return items;
}

export type Pagination = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export function readPagination(value: unknown): Pagination {
  const root = readRecord(value);
  const pageInfo = readRecord(root.pagination, "Pagination");
  const { total, page, limit, totalPages } = pageInfo;
  if (
    typeof total !== "number" ||
    typeof page !== "number" ||
    typeof limit !== "number" ||
    typeof totalPages !== "number"
  ) {
    throw new Error("Pagination data was invalid.");
  }
  return { total, page, limit, totalPages };
}

export async function apiJson(path: string, init: RequestInit = {}): Promise<unknown> {
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const response = await fetch(`/api${path}`, { ...init, headers });
  if (response.status === 204) {
    if (!response.ok) throw new ApiError("The request failed.", response.status);
    return null;
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    if (!response.ok) throw new ApiError(`The request failed (${response.status}).`, response.status);
    throw new Error("The server returned an invalid response.");
  }
  if (!response.ok) {
    const message =
      isRecord(payload) && typeof payload.message === "string"
        ? payload.message
        : `The request failed (${response.status}).`;
    throw new ApiError(message, response.status);
  }
  return payload;
}

export function queryString(values: Record<string, string | number | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && String(value).trim() !== "") params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function money(value: unknown): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2,
  }).format(value);
}

export function displayDate(value: unknown): string {
  if (typeof value !== "string" && !(value instanceof Date)) return "—";
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date);
}
