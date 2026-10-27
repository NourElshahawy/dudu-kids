// "دودو بيكبر معاك" — the children a parent added. Only what the size estimate needs:
// no photos, no exact birthday (month + year only).
// Today: localStorage on this device. Later: a Supabase "child_profiles" table owned by the customer.
//
// A profile: { id, name, sex: "boy" | "girl" | "skip", birthMonth (1-12), birthYear,
//              currentSize (size key or null = "not sure"), heightCm, weightKg,
//              reminder: null | "whatsapp" | "email"  (saved for later — nothing is sent yet),
//              restockReminder: "tell me when the next size arrives" (saved for later too), createdAt }
import { readStorage, removeStorage, writeStorage } from "@/utils/storage.js";
import { randomId } from "@/utils/id.js";

const KEY = "child-profiles";
const SEXES = ["boy", "girl", "skip"];
const REMINDERS = ["whatsapp", "email"];

const read = () => {
  const profiles = readStorage(KEY, []);
  return Array.isArray(profiles) ? profiles : [];
};

const numberOrNull = (value, min, max) => {
  const number = Number(value);
  return value === "" || value == null || !Number.isFinite(number) || number < min || number > max ? null : Math.round(number * 10) / 10;
};

/** keeps only the fields we store, in the right shape */
function clean(input, base = {}) {
  const next = { ...base, ...input };
  return {
    id: base.id ?? randomId(),
    name: typeof next.name === "string" ? next.name.trim().slice(0, 30) || null : null,
    sex: SEXES.includes(next.sex) ? next.sex : "skip",
    birthMonth: Math.min(12, Math.max(1, Number(next.birthMonth) || 1)),
    birthYear: Number(next.birthYear),
    currentSize: next.currentSize || null,
    heightCm: numberOrNull(next.heightCm, 30, 180),
    weightKg: numberOrNull(next.weightKg, 1, 80),
    reminder: REMINDERS.includes(next.reminder) ? next.reminder : null,
    restockReminder: Boolean(next.restockReminder),
    createdAt: base.createdAt ?? new Date().toISOString(),
  };
}

export async function listChildProfiles() {
  return structuredClone(read());
}

export async function createChildProfile(input) {
  const profile = clean(input);
  writeStorage(KEY, [...read(), profile]);
  return structuredClone(profile);
}

export async function updateChildProfile(id, changes) {
  const profiles = read();
  const existing = profiles.find((profile) => profile.id === id);
  if (!existing) return null;
  const updated = clean(changes, existing);
  writeStorage(KEY, profiles.map((profile) => (profile.id === id ? updated : profile)));
  return structuredClone(updated);
}

export async function removeChildProfile(id) {
  writeStorage(KEY, read().filter((profile) => profile.id !== id));
}

/** "امسحي بياناتي" — every child profile on this device */
export async function removeAllChildProfiles() {
  removeStorage(KEY);
}
