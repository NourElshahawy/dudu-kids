// Saved addresses per customer. Today localStorage; later a Supabase "addresses" table (user_id column).
import { readStorage, writeStorage } from "@/utils/storage.js";
import { randomId } from "@/utils/id.js";

const key = (userId) => `addresses:${userId}`;

// exactly one default address whenever there is at least one
function withOneDefault(addresses, preferredId) {
  if (!addresses.length) return addresses;
  const defaultId = preferredId ?? addresses.find((address) => address.isDefault)?.id ?? addresses[0].id;
  return addresses.map((address) => ({ ...address, isDefault: address.id === defaultId }));
}

/** Default address first */
export async function getAddresses(userId) {
  const addresses = readStorage(key(userId), []);
  return structuredClone([...addresses].sort((a, b) => Number(b.isDefault) - Number(a.isDefault)));
}

/** Creates (no id) or updates (with id) an address. Returns the saved address. */
export async function saveAddress(userId, address) {
  const addresses = readStorage(key(userId), []);
  const saved = { ...address, id: address.id ?? randomId() };
  const next = address.id ? addresses.map((entry) => (entry.id === saved.id ? saved : entry)) : [...addresses, saved];
  writeStorage(key(userId), withOneDefault(next, saved.isDefault ? saved.id : undefined));
  return structuredClone(saved);
}

export async function deleteAddress(userId, id) {
  writeStorage(key(userId), withOneDefault(readStorage(key(userId), []).filter((address) => address.id !== id)));
}

export async function setDefaultAddress(userId, id) {
  writeStorage(key(userId), withOneDefault(readStorage(key(userId), []), id));
}
