// Dressing rules for "لبّس دودو".
// An outfit is { top, bottom, full } — each a product or null.

export const SLOTS = ["bottom", "top", "full"];
export const EMPTY_OUTFIT = { top: null, bottom: null, full: null };

export const slotOf = (product) => product.dressAnchor?.slot;

/**
 * A new piece replaces the old one in its slot.
 * "full" (rompers, sets) takes off top and bottom; a top or bottom takes off the "full" piece.
 */
export function dress(outfit, product) {
  const slot = slotOf(product);
  if (!slot) return outfit;
  if (slot === "full") return { top: null, bottom: null, full: product };
  return { ...outfit, [slot]: product, full: null };
}

export const undress = (outfit, slot) => ({ ...outfit, [slot]: null });

/** Worn pieces in the order they are drawn (bottom, then top / full) */
export const wornPieces = (outfit) => SLOTS.map((slot) => outfit[slot]).filter(Boolean);

export const toIds = (outfit) => Object.fromEntries(SLOTS.map((slot) => [slot, outfit[slot]?.id ?? null]));
