// Favourite product ids. Today in localStorage; later a Supabase table per user.
import { readStorage, writeStorage } from "@/utils/storage.js";

const KEY = "favorites";

export async function getFavoriteIds() {
  return readStorage(KEY, []);
}

export async function saveFavoriteIds(ids) {
  writeStorage(KEY, ids);
}
