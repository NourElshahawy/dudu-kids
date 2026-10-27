// Contact form messages. Today saved in localStorage only (nothing is sent);
// later an insert into a Supabase "messages" table (+ an email / WhatsApp notification to the shop).
import { readStorage, writeStorage } from "@/utils/storage.js";
import { randomId } from "@/utils/id.js";

const KEY = "contact-messages";

export async function sendContactMessage(message) {
  const saved = { ...message, id: randomId(), createdAt: new Date().toISOString() };
  writeStorage(KEY, [saved, ...readStorage(KEY, [])]);
  return structuredClone(saved);
}
