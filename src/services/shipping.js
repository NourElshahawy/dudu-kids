// Governorates + delivery fees. Today a static file; later a Supabase table.
import { governorates } from "@/data/shipping.js";

export async function getGovernorates() {
  return structuredClone(governorates);
}
