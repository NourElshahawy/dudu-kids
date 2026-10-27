// localStorage that never throws (private mode, blocked storage, bad JSON)
const PREFIX = "dudu:";

/** The real localStorage key (e.g. to recognise "storage" events from other tabs) */
export const storageKey = (key) => PREFIX + key;

export function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // storage full or blocked: the app keeps working, the value just isn't saved
  }
}

export function removeStorage(key) {
  try {
    window.localStorage.removeItem(PREFIX + key);
  } catch {
    // ignore
  }
}
