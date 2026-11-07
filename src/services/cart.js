// The basket is saved as plain lines { productId, size, color, quantity, gift }; product details are
// loaded fresh from the products service, so prices are never stale.
// Today localStorage; later a Supabase "carts" table for logged-in customers.
import { readStorage, writeStorage } from "@/utils/storage.js";

const KEY = "cart";

export async function loadCartLines() {
  const lines = readStorage(KEY, []);
  return Array.isArray(lines) ? lines.filter((line) => line?.productId && line.quantity > 0) : [];
}

export async function saveCartLines(lines) {
  writeStorage(KEY, lines);
}
