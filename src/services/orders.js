// Orders. Today mock orders in localStorage (UI only, nothing is sent anywhere);
// later an insert into a Supabase "orders" table.
import { readStorage, writeStorage } from "@/utils/storage.js";
import { randomId } from "@/utils/id.js";

const KEY = "orders";

// DK-261027-4831: date + 4 random digits, easy to read on the phone
function orderNumber(date) {
  const ymd = date.toISOString().slice(2, 10).replaceAll("-", "");
  return `DK-${ymd}-${String(Math.floor(1000 + Math.random() * 9000))}`;
}

/** Saves the order and returns it with id, number, status and createdAt. */
export async function createOrder(order) {
  const now = new Date();
  const saved = { ...order, id: randomId(), number: orderNumber(now), status: "new", createdAt: now.toISOString() };
  writeStorage(KEY, [saved, ...readStorage(KEY, [])]);
  return structuredClone(saved);
}

export async function getOrder(id) {
  return structuredClone(readStorage(KEY, []).find((order) => order.id === id) ?? null);
}

export async function getOrders() {
  return structuredClone(readStorage(KEY, []));
}

/** Orders of a customer: placed while logged in, or earlier with the same phone number. */
export async function getOrdersForUser(user) {
  const orders = readStorage(KEY, []).filter(
    (order) => order.userId === user.id || (user.phone && order.customer?.phone === user.phone)
  );
  return structuredClone(orders);
}
