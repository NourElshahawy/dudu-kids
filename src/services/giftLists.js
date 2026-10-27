// "لستة السبوع" — gift lists.
// Today: localStorage on this device. Later: a Supabase "gift_lists" table (+ "gift_reservations"),
// realtime for subscribeToGiftList, and a hashed owner token checked by a row-level policy.
//
// A list: { id, ownerToken, babyName, parentName, sebouDate, message, deliveryAddress,
//           items: [{ id, productId, size, quantity, reservedQuantity, reservations: [{ giverName, orderId, quantity, date }] }],
//           createdAt, updatedAt }
//
// Sharing without a backend: the share link carries a snapshot of the list (?d=...) — ids, sizes,
// quantities, names, date and how many are already taken; never who reserved, and of the address only
// the governorate (so family sending a gift there pays the right delivery fee).
// A device that doesn't have the list builds it from the snapshot (a "guest copy" without ownerToken).
// Reservations made on that device stay on that device until Supabase.
import { readStorage, storageKey, writeStorage } from "@/utils/storage.js";
import { randomId } from "@/utils/id.js";

const LISTS = "gift-lists"; // { [id]: list }
const OWNED = "gift-lists-owned"; // { [id]: ownerToken } — only on the creator's device

const MESSAGE_MAX = 200;
const NAME_MAX = 40;

const clone = (data) => structuredClone(data);
const readLists = () => readStorage(LISTS, {}) ?? {};
const readOwned = () => readStorage(OWNED, {}) ?? {};

// ---- change notifications (this tab + other tabs) ----
const listeners = new Map(); // id → Set(callback)

function notify(id) {
  listeners.get(id)?.forEach((callback) => callback());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === storageKey(LISTS)) listeners.forEach((_, id) => notify(id));
  });
}

function saveList(list) {
  writeStorage(LISTS, { ...readLists(), [list.id]: list });
  notify(list.id);
}

// short, URL-friendly id: 8 characters, no look-alikes (0/o, 1/l)
const ID_ALPHABET = "23456789abcdefghijkmnpqrstuvwxyz";
function shortId(length = 8) {
  const bytes = globalThis.crypto?.getRandomValues?.(new Uint8Array(length)) ?? Array.from({ length }, () => Math.random() * 256);
  return Array.from(bytes, (byte) => ID_ALPHABET[Math.floor(byte) % ID_ALPHABET.length]).join("");
}

const cleanText = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "") || null;

function cleanItems(items) {
  return items
    .filter((item) => item?.productId && item.size && item.quantity > 0)
    .map((item) => ({
      id: item.id ?? shortId(6),
      productId: item.productId,
      size: item.size,
      quantity: Math.min(99, Math.round(item.quantity)),
      reservedQuantity: Math.min(item.reservedQuantity ?? 0, item.quantity),
      reservations: item.reservations ?? [],
    }));
}

const isOwnerOf = (list) => Boolean(list?.ownerToken) && readOwned()[list.id] === list.ownerToken;

/** What a page may see: the owner gets everything; family never gets the address or the token. */
function publicView(list) {
  const isOwner = isOwnerOf(list);
  const { ownerToken, deliveryAddress, ...rest } = list; // eslint-disable-line no-unused-vars
  return clone({
    ...rest,
    isOwner,
    hasAddress: Boolean(deliveryAddress) || Boolean(list.hasAddress),
    // the only part of the address family may know: it sets the delivery fee
    deliveryGovernorate: deliveryAddress?.governorate ?? list.deliveryGovernorate ?? null,
    deliveryAddress: isOwner ? deliveryAddress ?? null : undefined,
    items: list.items.map((item) => ({
      ...item,
      // giver names are for the owner only
      reservations: isOwner ? item.reservations : [],
    })),
  });
}

// ---- snapshot (?d=) ----
const toBase64Url = (text) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(text))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

function fromBase64Url(value) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function encodeSnapshot(list) {
  return toBase64Url(
    JSON.stringify({
      v: 1,
      id: list.id,
      b: list.babyName,
      p: list.parentName,
      d: list.sebouDate,
      m: list.message,
      a: list.deliveryAddress || list.hasAddress ? 1 : 0, // "has an address"
      g: list.deliveryAddress?.governorate ?? list.deliveryGovernorate ?? null, // its governorate only, never the rest
      c: list.createdAt,
      u: list.updatedAt,
      i: list.items.map((item) => [item.id, item.productId, item.size, item.quantity, item.reservedQuantity]),
    })
  );
}

function decodeSnapshot(id, value) {
  try {
    const data = JSON.parse(fromBase64Url(value));
    if (data?.v !== 1 || data.id !== id || !Array.isArray(data.i) || !data.p || !data.d) return null;
    return {
      id,
      babyName: cleanText(data.b, NAME_MAX),
      parentName: cleanText(data.p, NAME_MAX),
      sebouDate: String(data.d).slice(0, 10),
      message: cleanText(data.m, MESSAGE_MAX),
      hasAddress: data.a === 1,
      deliveryGovernorate: data.a === 1 && typeof data.g === "string" ? data.g.slice(0, 40) : null,
      createdAt: data.c ?? null,
      updatedAt: data.u ?? data.c ?? null,
      items: cleanItems(
        data.i.map(([itemId, productId, size, quantity, reserved]) => ({
          id: String(itemId),
          productId: String(productId),
          size: String(size),
          quantity: Number(quantity) || 0,
          reservedQuantity: Number(reserved) || 0,
        }))
      ),
    };
  } catch {
    return null;
  }
}

/** A newer snapshot updates a guest copy; reservations made on this device are kept. */
function mergeSnapshot(local, snapshot) {
  if (local && (isOwnerOf(local) || (local.updatedAt ?? "") >= (snapshot.updatedAt ?? ""))) {
    // still take the higher "taken" counts the owner shared
    const items = local.items.map((item) => {
      const shared = snapshot.items.find((entry) => entry.id === item.id);
      return shared ? { ...item, reservedQuantity: Math.min(item.quantity, Math.max(item.reservedQuantity, shared.reservedQuantity)) } : item;
    });
    // copies saved before the governorate was shared get it from the link
    return { ...local, items, deliveryGovernorate: local.deliveryGovernorate ?? snapshot.deliveryGovernorate ?? null };
  }
  const items = snapshot.items.map((item) => {
    const old = local?.items.find((entry) => entry.id === item.id);
    if (!old) return item;
    return { ...item, reservations: old.reservations, reservedQuantity: Math.min(item.quantity, Math.max(item.reservedQuantity, old.reservedQuantity)) };
  });
  return { ...snapshot, items };
}

// ---- public API (all async, like the future Supabase calls) ----

/** Creates a list on this device and remembers that this device owns it. */
export async function createGiftList({ babyName, parentName, sebouDate, message, deliveryAddress, items }) {
  const now = new Date().toISOString();
  const list = {
    id: shortId(),
    ownerToken: randomId(),
    babyName: cleanText(babyName, NAME_MAX),
    parentName: cleanText(parentName, NAME_MAX),
    sebouDate,
    message: cleanText(message, MESSAGE_MAX),
    deliveryAddress: deliveryAddress ?? null,
    items: cleanItems(items),
    createdAt: now,
    updatedAt: now,
  };
  writeStorage(OWNED, { ...readOwned(), [list.id]: list.ownerToken });
  saveList(list);
  return publicView(list);
}

/**
 * The list as this device may see it (isOwner tells which view to show).
 * snapshot: the ?d= value of a share link — used when this device doesn't have the list yet.
 */
export async function getGiftList(id, { snapshot } = {}) {
  const local = readLists()[id] ?? null;
  const shared = snapshot ? decodeSnapshot(id, snapshot) : null;
  if (!local && !shared) return null;
  if (!shared) return publicView(local);

  const merged = mergeSnapshot(local, shared);
  if (JSON.stringify(merged) !== JSON.stringify(local)) {
    writeStorage(LISTS, { ...readLists(), [id]: merged }); // keep a copy so reservations work here
  }
  return publicView(merged);
}

/** Owner only: change details or items (items keep their ids and reservations). */
export async function updateGiftList(id, changes) {
  const list = readLists()[id];
  if (!isOwnerOf(list)) throw new Error("not-owner");
  const next = { ...list, updatedAt: new Date().toISOString() };
  if ("babyName" in changes) next.babyName = cleanText(changes.babyName, NAME_MAX);
  if ("parentName" in changes) next.parentName = cleanText(changes.parentName, NAME_MAX) ?? list.parentName;
  if ("sebouDate" in changes) next.sebouDate = changes.sebouDate;
  if ("message" in changes) next.message = cleanText(changes.message, MESSAGE_MAX);
  if ("deliveryAddress" in changes) next.deliveryAddress = changes.deliveryAddress ?? null;
  if ("items" in changes) {
    next.items = cleanItems(
      changes.items.map((item) => {
        const old = list.items.find((entry) => entry.id === item.id);
        // never ask for fewer than were already bought
        const quantity = old ? Math.max(item.quantity, old.reservedQuantity) : item.quantity;
        return old ? { ...old, quantity } : { ...item, quantity };
      })
    );
  }
  saveList(next);
  return publicView(next);
}

/** Owner only. */
export async function removeGiftList(id) {
  const lists = readLists();
  if (!isOwnerOf(lists[id])) throw new Error("not-owner");
  delete lists[id];
  writeStorage(LISTS, lists);
  const owned = readOwned();
  delete owned[id];
  writeStorage(OWNED, owned);
  notify(id);
}

/** Marks gifts as taken after an order. Safe to call twice for the same order. */
export async function reserveItem(listId, itemId, { giverName, orderId, quantity = 1 }) {
  const list = readLists()[listId];
  const item = list?.items.find((entry) => entry.id === itemId);
  if (!item) return null;
  if (item.reservations.some((reservation) => reservation.orderId === orderId)) return publicView(list);

  const taken = Math.min(quantity, item.quantity - item.reservedQuantity);
  const next = {
    ...list,
    items: list.items.map((entry) =>
      entry.id !== itemId
        ? entry
        : {
            ...entry,
            reservedQuantity: entry.reservedQuantity + Math.max(0, taken),
            reservations: [...entry.reservations, { giverName: cleanText(giverName, NAME_MAX), orderId, quantity, date: new Date().toISOString() }],
          }
    ),
  };
  saveList(next);
  return publicView(next);
}

/** callback() runs whenever the list changes (this tab or another one). Returns unsubscribe. */
export function subscribeToGiftList(id, callback) {
  if (!listeners.has(id)) listeners.set(id, new Set());
  listeners.get(id).add(callback);
  return () => listeners.get(id)?.delete(callback);
}

/** Lists created on this device ("لستاتي"), newest first. */
export async function getMyGiftLists() {
  const lists = readLists();
  return Object.keys(readOwned())
    .map((id) => lists[id])
    .filter((list) => list && isOwnerOf(list))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(publicView);
}

/** "/gift-list/<id>?d=<snapshot>" — the link the owner shares. */
export function giftListSharePath(list) {
  const full = readLists()[list.id] ?? list;
  return `/gift-list/${list.id}?d=${encodeSnapshot(full)}`;
}
