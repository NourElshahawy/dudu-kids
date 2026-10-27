import { products } from "@/data/products.js";
import { categories } from "@/data/categories.js";

const categoryName = (key) => categories.find((category) => category.key === key).name;

// Walking Dudu image (walk.webp) is 619 x 1180, feet at 61% from the left
const WALK_RATIO = 619 / 1180;
const WALK_FEET_X = 0.61;

// Balcony svg (600 x 1000): rope ring at 40% height, railing top at 47%
const BALCONY_RATIO = 0.6;
const RING_Y = 0.4;
const RAIL_Y = 0.47;
const RING_X_LEFT = 592 / 600;
const RING_X_RIGHT = 8 / 600;

// When each part of the walk happens (scroll progress 0 → 1)
export const TIMING = {
  hopOnStart: 0.05,
  onRope: 0.09,
  offRope: 0.89,
  onLeftRail: 0.93,
  atDoor: 0.97,
  gone: 1,
};

/** Builds every position the section needs from the scene size (px). */
export function buildLayout(width, height) {
  const base = Math.min(height, width * 1.45);

  const balconyHeight = Math.min(height * 0.86, width * 1.5);
  const balconyWidth = balconyHeight * BALCONY_RATIO;
  const balconyTop = height - balconyHeight;
  const anchorY = balconyTop + balconyHeight * RING_Y;
  const railY = balconyTop + balconyHeight * RAIL_Y;

  const itemWidth = base * 0.2;
  const itemSlot = base * 0.28;
  const signWidth = base * 0.19;
  const signSlot = base * 0.26;
  const ropeMargin = base * 0.28;

  // right → left: sign, its products, next sign ...
  const groups = ["newborn", "girls", "boys"];
  const sequence = groups.flatMap((category) => [
    { type: "sign", key: `sign-${category}`, category, label: categoryName(category) },
    ...products
      .filter((product) => product.homeSection === "clothesline" && product.category === category)
      .map((product) => ({ type: "item", key: product.id, product })),
  ]);

  const ropeLength =
    sequence.reduce((sum, entry) => sum + (entry.type === "sign" ? signSlot : itemSlot), 0) + ropeMargin * 2;

  const leftAnchorX = balconyWidth * RING_X_LEFT;
  const rightAnchorX = leftAnchorX + ropeLength;
  const rightBalconyX = rightAnchorX - balconyWidth * RING_X_RIGHT;
  const worldWidth = rightBalconyX + balconyWidth;

  let cursor = rightAnchorX - ropeMargin;
  const entries = sequence.map((entry) => {
    const slot = entry.type === "sign" ? signSlot : itemSlot;
    const centerX = cursor - slot / 2;
    cursor -= slot;
    return { ...entry, centerX };
  });

  const duduHeight = base * 0.36;

  return {
    width, height, base, worldWidth,
    balconyHeight, balconyWidth, balconyTop, rightBalconyX,
    anchorY, railY, leftAnchorX, rightAnchorX,
    sag: base * 0.03,
    maxDip: base * 0.08,
    itemWidth, signWidth, entries,
    dudu: {
      height: duduHeight,
      width: duduHeight * WALK_RATIO,
      feetX: WALK_FEET_X,
      startX: rightBalconyX + balconyWidth * 0.3,
      leftRailX: balconyWidth * 0.68,
      doorX: balconyWidth * 0.38,
    },
  };
}

const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (t) => Math.min(1, Math.max(0, t));
const segment = (p, from, to) => clamp01((p - from) / (to - from));

/** Where Dudu is at a given scroll progress. */
export function duduAt(layout, p) {
  const { dudu, rightAnchorX, leftAnchorX, railY, anchorY, base } = layout;
  const hop = (t) => Math.sin(Math.PI * t) * base * 0.05;

  let x, y, onRope = false, opacity = 1, scale = 1;

  if (p < TIMING.hopOnStart) {
    x = dudu.startX; y = railY;
  } else if (p < TIMING.onRope) {
    const t = segment(p, TIMING.hopOnStart, TIMING.onRope);
    x = lerp(dudu.startX, rightAnchorX - base * 0.03, t);
    y = lerp(railY, anchorY, t) - hop(t);
  } else if (p < TIMING.offRope) {
    const t = segment(p, TIMING.onRope, TIMING.offRope);
    x = lerp(rightAnchorX - base * 0.03, leftAnchorX + base * 0.03, t);
    onRope = true;
  } else if (p < TIMING.onLeftRail) {
    const t = segment(p, TIMING.offRope, TIMING.onLeftRail);
    x = lerp(leftAnchorX + base * 0.03, dudu.leftRailX, t);
    y = lerp(anchorY, railY, t) - hop(t);
  } else {
    const t = segment(p, TIMING.onLeftRail, TIMING.atDoor);
    x = lerp(dudu.leftRailX, dudu.doorX, t);
    y = railY;
    const fade = segment(p, TIMING.atDoor - 0.01, TIMING.gone);
    opacity = 1 - fade;
    scale = 1 - fade * 0.35;
  }

  const u = (x - leftAnchorX) / (rightAnchorX - leftAnchorX);
  const dip = onRope ? layout.maxDip * Math.min(1, 4 * u * (1 - u) + 0.35) : 0;

  if (onRope) y = ropeY(layout, x, { u, dip });

  return { x, y, onRope, u, dip, opacity, scale };
}

/** Rope height at world x. The rope dips into a V under Dudu's weight. */
export function ropeY(layout, x, dudu) {
  const { leftAnchorX, rightAnchorX, anchorY, sag } = layout;
  const u = clamp01((x - leftAnchorX) / (rightAnchorX - leftAnchorX));
  let y = anchorY + sag * 4 * u * (1 - u);

  if (dudu && dudu.dip > 0) {
    const du = Math.min(0.999, Math.max(0.001, dudu.u));
    y += dudu.dip * (u < du ? u / du : (1 - u) / (1 - du));
  }
  return y;
}

/** Camera keeps Dudu around the middle of the screen. */
export function cameraX(layout, duduX) {
  const target = layout.width * 0.5 - duduX;
  return Math.min(0, Math.max(layout.width - layout.worldWidth, target));
}
