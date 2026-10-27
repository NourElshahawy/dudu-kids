// "دودو تاني" pickup requests (UI only today: nothing is sent, the request is saved on this device).
// Later: a Supabase "dudu_again_requests" table, and the shop is notified on WhatsApp.
//
// A request: { id, number, status: "new", userId, name, phone, governorate, area, pickupTime, notes,
//              items: [{ type, size, condition }], createdAt }
import { readStorage, writeStorage } from "@/utils/storage.js";
import { randomId } from "@/utils/id.js";

const KEY = "dudu-again-requests";

// DA-261027-4831: date + 4 random digits, like order numbers
function requestNumber(date) {
  const ymd = date.toISOString().slice(2, 10).replaceAll("-", "");
  return `DA-${ymd}-${String(Math.floor(1000 + Math.random() * 9000))}`;
}

const read = () => {
  const list = readStorage(KEY, []);
  return Array.isArray(list) ? list : [];
};

/** Saves the request and returns it with id, number, status and createdAt. */
export async function createRequest(request) {
  const now = new Date();
  const saved = { ...request, id: randomId(), number: requestNumber(now), status: "new", createdAt: now.toISOString() };
  writeStorage(KEY, [saved, ...read()]);
  return structuredClone(saved);
}

/** Requests of a customer: sent while logged in, or earlier with the same phone number (newest first). */
export async function listMyRequests(user) {
  const mine = read().filter((request) => request.userId === user?.id || (user?.phone && request.phone === user.phone));
  return structuredClone(mine);
}
