export type CartItem = { productId: string; quantity: number };

const storageKey = "pixelmart.cart";
const updateEvent = "pixelmart:cart-updated";

export function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(storageKey);
  if (!raw) return [];
  let decoded: unknown;
  try {
    decoded = JSON.parse(raw);
  } catch (error) {
    throw new Error("Your saved cart could not be read.", { cause: error });
  }
  if (!Array.isArray(decoded)) throw new Error("Your saved cart has an invalid format.");
  const items = decoded.map((item): CartItem => {
    if (
      typeof item !== "object" ||
      item === null ||
      !("productId" in item) ||
      typeof item.productId !== "string" ||
      !("quantity" in item) ||
      typeof item.quantity !== "number" ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 20
    ) {
      throw new Error("Your saved cart contains an invalid item.");
    }
    return { productId: item.productId, quantity: item.quantity };
  });
  return items;
}

export function saveCart(items: CartItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(storageKey, JSON.stringify(items));
  window.dispatchEvent(new Event(updateEvent));
}

export function addToCart(productId: string, quantity = 1) {
  const items = readCart();
  const existing = items.find((item) => item.productId === productId);
  if (existing) {
    existing.quantity = Math.min(20, existing.quantity + quantity);
  } else {
    items.push({ productId, quantity: Math.max(1, Math.min(20, quantity)) });
  }
  saveCart(items);
}

export function clearCart() {
  saveCart([]);
}

export const cartUpdateEvent = updateEvent;
