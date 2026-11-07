// Orders. Today saved in localStorage, and the customer sends them to the shop on WhatsApp (checkout opens it
// with the order written out); later an insert into a Supabase "orders" table.
import { readStorage, removeStorage, writeStorage } from "@/utils/storage.js";
import { governorates } from "@/data/shipping.js";

const KEY = "orders";
const OWN_BALLOON = "order-balloon"; // this browser's last order, waiting to fly on the next home visit

// DK-261027-4831: date (YYMMDD) + 4 random digits, easy to read on the phone — and unique on this device
function orderNumber(date, taken) {
  const ymd = date.toISOString().slice(2, 10).replaceAll("-", "");
  let number;
  do number = `DK-${ymd}-${String(Math.floor(1000 + Math.random() * 9000))}`;
  while (taken.has(number));
  return number;
}

/**
 * Gives a new order its id (= its DK-… number), status and createdAt — synchronously, so checkout can write
 * the WhatsApp message (which needs the number) and open WhatsApp inside the click itself.
 * status "pending_confirmation": a sales rep confirms it on WhatsApp (by hand, until the shop's system is connected).
 */
export function prepareOrder(order) {
  const now = new Date();
  const number = orderNumber(now, new Set(readStorage(KEY, []).map((saved) => saved.number)));
  return { ...order, id: number, number, status: "pending_confirmation", createdAt: now.toISOString() };
}

/** Saves an order from prepareOrder() and returns it. */
export async function createOrder(order) {
  const saved = structuredClone(order);
  writeStorage(KEY, [saved, ...readStorage(KEY, []).filter((existing) => existing.id !== saved.id)]);
  // "your balloon": the next home visit releases one balloon from this governorate
  const governorate = order.shippingGovernorate ?? order.address?.governorate;
  if (governorate) writeStorage(OWN_BALLOON, { governorate });
  return structuredClone(saved);
}

export async function getOrder(id) {
  return structuredClone(readStorage(KEY, []).find((order) => order.id === id) ?? null);
}

/** Orders of a customer: placed while logged in, or earlier with the same phone number. */
export async function getOrdersForUser(user) {
  const orders = readStorage(KEY, []).filter(
    (order) => order.userId === user.id || (user.phone && order.customer?.phone === user.phone)
  );
  return structuredClone(orders);
}

// ---- "بالونة لكل أوردر": new orders as balloons on the home page ----
// Only the governorate is ever sent — no names, no products, no prices — and never at the moment of
// the order, so nobody can tell who ordered.
//
// TODO (Supabase): replace the demo below with Supabase Realtime on the orders table
// (an insert → emit { governorate } after a short random delay). The "own balloon" part stays.

const DEMO_FIRST_MS = 8000;
const DEMO_MIN_MS = 20000;
const DEMO_MAX_MS = 40000;
const OWN_DELAY_MS = 1500;

const randomBetween = (min, max) => min + Math.random() * (max - min);

/**
 * callback({ governorate, own }) for every new order. Returns an unsubscribe function.
 * own = true: this browser's own last order (released once, then forgotten).
 * Demo orders are emitted in development ONLY (import.meta.env.DEV); production emits no demo orders.
 */
export function subscribeToNewOrders(callback) {
  const timers = [];

  const own = readStorage(OWN_BALLOON, null);
  if (own?.governorate) {
    // forgotten only once it really flies (an unsubscribe before that keeps it for the next visit)
    timers.push(
      setTimeout(() => {
        removeStorage(OWN_BALLOON);
        callback({ governorate: own.governorate, own: true });
      }, OWN_DELAY_MS)
    );
  }

  if (import.meta.env.DEV) {
    const next = (delay) => {
      timers.push(
        setTimeout(() => {
          const pick = governorates[Math.floor(Math.random() * governorates.length)];
          callback({ governorate: pick.key, own: false });
          next(randomBetween(DEMO_MIN_MS, DEMO_MAX_MS));
        }, delay)
      );
    };
    next(DEMO_FIRST_MS);
  }

  return () => timers.forEach(clearTimeout);
}
