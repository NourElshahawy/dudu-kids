// The outfit Dudu is wearing in "لبّس دودو" — kept on this device so a reload doesn't undress him.
// Stored as product ids: { top, bottom, full }.
import { readStorage, writeStorage } from "@/utils/storage.js";

const KEY = "dress-dudu-outfit";

export async function loadOutfitIds() {
  return readStorage(KEY, { top: null, bottom: null, full: null });
}

export async function saveOutfitIds(ids) {
  writeStorage(KEY, ids);
}
