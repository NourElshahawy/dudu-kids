// Unique ids for mock records (Supabase will create real uuids later).
// randomUUID needs a secure context (https / localhost); testing on a phone over the LAN uses the fallback.
export const randomId = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
