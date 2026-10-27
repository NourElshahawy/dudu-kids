// The gift stage is drawn in "stage units" and scaled to fit the screen.
// Wide screens: square stage on the left, text on the right.
// Tall screens: taller stage at the bottom, text on top.

export const GIFT_ITEMS = ["snowsuit-floral-bunny", "romper-floral-pink", "romper-gray-sailor"];

const WIDE = {
  width: 1000,
  height: 1000,
  box: { centerX: 500, top: 700, width: 300 },
  items: [
    { x: 175, y: 330, width: 250 },
    { x: 500, y: 200, width: 250 },
    { x: 825, y: 330, width: 250 },
  ],
  dudu: { height: 205 },
};

const TALL = {
  width: 1000,
  height: 1300,
  box: { centerX: 500, top: 1000, width: 320 },
  items: [
    { x: 215, y: 450, width: 320 },
    { x: 500, y: 185, width: 320 },
    { x: 785, y: 450, width: 320 },
  ],
  dudu: { height: 270 },
};

export function buildLayout(width, height) {
  const tall = width / height < 1.1;
  const stage = tall ? TALL : WIDE;

  if (tall) {
    const fit = Math.min(width / stage.width, (height * 0.56) / stage.height);
    return {
      ...stage, tall, fit,
      left: (width - stage.width * fit) / 2,
      top: height - stage.height * fit - height * 0.02,
    };
  }

  const fit = Math.min(height / stage.height, (width * 0.6) / stage.width);
  return {
    ...stage, tall, fit,
    left: Math.max(width * 0.03, width * 0.6 - stage.width * fit),
    top: (height - stage.height * fit) / 2,
  };
}

// When each step happens (scroll progress 0 → 1)
export const TIMING = {
  bowStart: 0.06,
  bowEnd: 0.16,
  lidStart: 0.14,
  lidEnd: 0.26,
  raysStart: 0.22,
  raysEnd: 0.32,
  itemsStart: 0.28,
  itemStep: 0.1,
  itemDuration: 0.15,
  duduStart: 0.62,
  duduEnd: 0.74,
  panelStart: 0.76,
  panelEnd: 0.84,
};

export const itemRange = (index) => {
  const start = TIMING.itemsStart + index * TIMING.itemStep;
  return [start, start + TIMING.itemDuration];
};
