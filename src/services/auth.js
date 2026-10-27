// FAKE authentication for the UI phase — everything stays in this browser's localStorage.
// It mirrors Supabase Auth so only this file changes later:
//   register        → supabase.auth.signUp (+ a "profiles" row for name / phone)
//   login           → supabase.auth.signInWithPassword
//   logout          → supabase.auth.signOut
//   getCurrentUser  → supabase.auth.getSession / getUser
//   onAuthChange    → supabase.auth.onAuthStateChange
// Mock only: the password is hashed before it is stored, but this is NOT real security.
//
// TODO (Supabase phase): decide the sign-in method — keep email + password, or add
// Google sign-in or WhatsApp OTP. Guest checkout (no account) must stay the main, easiest path:
// an account is only ever optional.
import { readStorage, removeStorage, storageKey, writeStorage } from "@/utils/storage.js";
import { randomId } from "@/utils/id.js";

const USERS = "mock-users";
const SESSION = "session";
const listeners = new Set();

/** error.code is a locale key, ready to show to the visitor */
export class AuthError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

async function hashPassword(password) {
  if (globalThis.crypto?.subtle) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`dudu:${password}`));
    return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  }
  // no WebCrypto (plain http on the LAN): a simple string hash is enough for a mock
  let hash = 2166136261;
  for (const char of `dudu:${password}`) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  return `fnv-${hash.toString(16)}`;
}

// what the app may see: everything except the password hash
function publicUser(user) {
  const { passwordHash: _hidden, ...visible } = user;
  return visible;
}
const normalizeEmail = (email) => email.trim().toLowerCase();

function startSession(user) {
  writeStorage(SESSION, { userId: user.id });
  const result = publicUser(user);
  listeners.forEach((listener) => listener(result));
  return result;
}

export async function getCurrentUser() {
  const session = readStorage(SESSION, null);
  if (!session) return null;
  const user = readStorage(USERS, []).find((entry) => entry.id === session.userId);
  return user ? publicUser(user) : null;
}

export async function register({ name, email, phone, password }) {
  const users = readStorage(USERS, []);
  if (users.some((user) => user.email === normalizeEmail(email))) throw new AuthError("auth.emailTaken");

  const user = {
    id: randomId(),
    name: name.trim(),
    email: normalizeEmail(email),
    phone,
    createdAt: new Date().toISOString(),
    passwordHash: await hashPassword(password),
  };
  writeStorage(USERS, [...users, user]);
  return startSession(user);
}

export async function login({ email, password }) {
  const user = readStorage(USERS, []).find((entry) => entry.email === normalizeEmail(email));
  // same message for "no account" and "wrong password", like a real auth server
  if (!user || user.passwordHash !== (await hashPassword(password))) throw new AuthError("auth.wrongCredentials");
  return startSession(user);
}

export async function logout() {
  removeStorage(SESSION);
  listeners.forEach((listener) => listener(null));
}

/** callback(user | null) on login / logout, also from other tabs. Returns an unsubscribe function. */
export function onAuthChange(callback) {
  listeners.add(callback);
  const handleStorage = (event) => event.key === storageKey(SESSION) && getCurrentUser().then(callback);
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}
