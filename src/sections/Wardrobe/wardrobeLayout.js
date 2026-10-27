// Everything in this section is placed in "room units":
// the room is 2000 x 1000 units and gets scaled to fit the screen.

export const WARDROBE = { x: 720, y: 140, width: 560, height: 830 };
export const ROD = { y: WARDROBE.y + 110, startX: WARDROBE.x + 65, endX: WARDROBE.x + 495 };
export const FLOOR_Y = 966;

export const DOORS = {
  top: WARDROBE.y + 62,
  leftX: WARDROBE.x + 30,
  rightX: WARDROBE.x + 280,
  width: 250,
  height: 550,
};

export const DRAWERS = {
  x: WARDROBE.x + 30,
  width: 500,
  height: 78,
  topY: WARDROBE.y + 628,
  bottomY: WARDROBE.y + 716,
};

export const JACKET_WIDTH = 150;
export const JACKET_COUNT = 5;
export const JACKET_XS = Array.from(
  { length: JACKET_COUNT },
  (_, index) => ROD.startX + 45 + (index * (ROD.endX - ROD.startX - 90)) / (JACKET_COUNT - 1)
);

// Showcase: where the jacket comes down to be shown (under the rod, in front)
export const SHOWCASE = { y: ROD.y + 150, scale: 1.6 };
export const HANGER_DROP = 30; // from the rod down to the hanger bar

// Dudu sizes (room units). hang.webp: hand at 90% x / 20% y of the image
export const DUDU_HANG = { height: 200, ratio: 739 / 991, handX: 0.9, handY: 0.2 };
export const DUDU_JUMP = { height: 170, ratio: 793 / 977 };
const HAND_TO_FEET = DUDU_HANG.height * (1 - DUDU_HANG.handY);

// When each step happens (scroll progress 0 → 1)
export const TIMING = {
  doorsStart: 0.05,
  doorsEnd: 0.18,
  zoomInStart: 0.15,
  zoomInEnd: 0.27,
  climbStart: 0.19,
  climbEnd: 0.29,
  zipEnd: 0.7,
  dropEnd: 0.79,
  drawerStart: 0.77,
  drawerEnd: 0.84,
  lidOpenStart: 0.84,
  lidOpenEnd: 0.88,
  jumpInStart: 0.88,
  jumpInEnd: 0.94,
  lidCloseStart: 0.94,
  lidCloseEnd: 0.97,
};

const DUDU_FLOOR = { x: 1395, y: FLOOR_Y };
// gift box sits in the bottom drawer; GIFT.top = top of the lid when the drawer is open
export const GIFT = { width: 150, left: 1000 - 75, top: DRAWERS.bottomY - 105, raise: -14 };
const GIFT_TOP_Y = GIFT.top + GIFT.raise + 30;
const LAND = { x: 1165, y: DRAWERS.topY - 2 }; // Dudu stands on the top drawer

const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (t) => Math.min(1, Math.max(0, t));
const segment = (p, from, to) => clamp01((p - from) / (to - from));
const ease = (t) => t * t * (3 - 2 * t);

// Sliding path right → left: move, stop at a jacket, move, stop ... move to the end
const STOPS = [ROD.endX, ...[...JACKET_XS].reverse(), ROD.startX];
// jacket index for each stop (null = rod ends)
const STOP_JACKET = [null, ...JACKET_XS.map((_, index) => JACKET_COUNT - 1 - index), null];
const MOVE_WEIGHT = 1.5;
const HOLD_WEIGHT = 1.6;
const PARTS = STOPS.slice(1).flatMap((x, index) => {
  const move = {
    from: STOPS[index], to: x, weight: MOVE_WEIGHT,
    leaving: STOP_JACKET[index], arriving: STOP_JACKET[index + 1],
  };
  const hold = { from: x, to: x, weight: HOLD_WEIGHT, holding: STOP_JACKET[index + 1] };
  return index < STOPS.length - 2 ? [move, hold] : [move];
});
const TOTAL_WEIGHT = PARTS.reduce((sum, part) => sum + part.weight, 0);

/** Dudu's x on the rod + how much each jacket is out on the showcase. */
function zipState(t) {
  const focus = new Array(JACKET_COUNT).fill(0);
  let left = t * TOTAL_WEIGHT;

  for (const part of PARTS) {
    if (left <= part.weight) {
      const u = left / part.weight;
      if (part.holding != null) focus[part.holding] = 1;
      // the old jacket goes back up during the first half, the new one comes down in the second half
      if (part.leaving != null) focus[part.leaving] = 1 - ease(clamp01(u / 0.5));
      if (part.arriving != null) focus[part.arriving] = ease(clamp01((u - 0.5) / 0.5));
      return { x: lerp(part.from, part.to, ease(u)), focus };
    }
    left -= part.weight;
  }
  return { x: ROD.startX, focus };
}

/** How much a jacket is "out" on the showcase (0 = on the rod, 1 = shown). */
export function focusOf(duduState, index) {
  return duduState.focus ? duduState.focus[index] : 0;
}

/** Camera: which room point sits in the screen center, and how much we zoom. */
export function cameraAt(p, fit, width, height) {
  const zoomRod = Math.min((height * 0.9) / (540 * fit), Math.max((width * 0.94) / (520 * fit), 2.1));
  const zoomDrawers = Math.min(Math.max((width * 0.9) / (560 * fit), 1.35), (height * 0.9) / (470 * fit));

  const intro = { x: 1000, y: 560, scale: 1 };
  const rod = { x: 1000, y: width < 760 ? 500 : 470, scale: zoomRod };
  const drawers = { x: 1000, y: width < 760 ? 720 : 790, scale: zoomDrawers };

  // on narrow screens the camera follows Dudu along the rod
  const visibleHalf = width / (2 * fit * zoomRod);
  const followMin = WARDROBE.x + visibleHalf - 10;
  const followMax = WARDROBE.x + WARDROBE.width - visibleHalf + 10;
  const duduX = duduAt(p).x;
  const followX = followMin < followMax ? Math.min(followMax, Math.max(followMin, duduX)) : 1000;

  if (p < TIMING.zoomInStart) return intro;
  if (p < TIMING.zoomInEnd) {
    const t = ease(segment(p, TIMING.zoomInStart, TIMING.zoomInEnd));
    return { x: lerp(intro.x, followX, t), y: lerp(intro.y, rod.y, t), scale: lerp(1, zoomRod, t) };
  }
  if (p < TIMING.zipEnd) return { ...rod, x: followX };

  const t = ease(segment(p, TIMING.zipEnd, TIMING.dropEnd));
  return { x: lerp(followX, drawers.x, t), y: lerp(rod.y, drawers.y, t), scale: lerp(zoomRod, zoomDrawers, t) };
}

/**
 * Dudu's anchor point + pose.
 * pose "jump": anchor = his feet. pose "hang": anchor = his hand on the hanger bar.
 */
export function duduAt(p) {
  const handY = ROD.y + HANGER_DROP;

  if (p < TIMING.climbStart) {
    return { x: DUDU_FLOOR.x, y: DUDU_FLOOR.y, hang: 0, scale: 1, opacity: 1, zipping: false };
  }

  if (p < TIMING.climbEnd) {
    // jumps up (feet anchor), then grabs the hanger (hand anchor)
    const t = ease(segment(p, TIMING.climbStart, TIMING.climbEnd));
    const feetY = lerp(DUDU_FLOOR.y, handY + HAND_TO_FEET, t) - Math.sin(Math.PI * t) * 120;
    const grabbed = t > 0.7;
    return {
      x: lerp(DUDU_FLOOR.x, ROD.endX, t),
      y: grabbed ? feetY - HAND_TO_FEET : feetY,
      hang: grabbed ? 1 : 0,
      scale: 1, opacity: 1, zipping: false,
    };
  }

  if (p < TIMING.zipEnd) {
    const t = segment(p, TIMING.climbEnd, TIMING.zipEnd);
    const { x, focus } = zipState(t);
    return { x, y: handY, hang: 1, scale: 1, opacity: 1, zipping: true, focus };
  }

  // lets go of the hanger and lands on the top drawer
  if (p < TIMING.jumpInStart) {
    const t = ease(segment(p, TIMING.zipEnd, TIMING.dropEnd));
    return {
      x: lerp(ROD.startX, LAND.x, t),
      y: lerp(handY + HAND_TO_FEET, LAND.y, t) - Math.sin(Math.PI * t) * 90,
      hang: 0, scale: 1, opacity: 1, zipping: false,
    };
  }

  // the lid is open: jumps up, then drops down inside the box
  const t = segment(p, TIMING.jumpInStart, TIMING.jumpInEnd);
  const up = ease(clamp01(t / 0.55));
  const down = ease(clamp01((t - 0.55) / 0.45));
  const peakY = GIFT_TOP_Y - 70;
  return {
    x: lerp(LAND.x, 1000, up),
    y: t < 0.55 ? lerp(LAND.y, peakY, up) : lerp(peakY, GIFT_TOP_Y + 215, down),
    hang: 0,
    scale: 1 - down * 0.2,
    opacity: p > TIMING.lidCloseEnd ? 0 : 1,
    zipping: false,
  };
}
