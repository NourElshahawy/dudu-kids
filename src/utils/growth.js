// Size estimates for "دودو بيكبر معاك". Everything here is an estimate from the age ranges
// (and height / weight ranges) in data/sizes.js — the page always says so.

const AVERAGE_MONTH_MS = 30.4375 * 24 * 60 * 60 * 1000;
const NEAR_NEXT_SHARE = 0.25; // height in the last quarter of the size's range = "almost the next size"

/** Age in months (with a fraction), counting from the middle of the birth month. */
export function ageInMonths(profile, now = new Date()) {
  const birth = new Date(profile.birthYear, profile.birthMonth - 1, 15);
  return Math.max(0, (now - birth) / AVERAGE_MONTH_MS);
}

/** The month a given age (in months) is reached, as a Date on the 1st */
export function dateAtAge(profile, months) {
  const birth = new Date(profile.birthYear, profile.birthMonth - 1, 15);
  const date = new Date(birth.getTime() + months * AVERAGE_MONTH_MS);
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

const indexOf = (sizes, key) => sizes.findIndex((size) => size.key === key);

/** size for an age: the range that contains it (the last size for older children) */
export function sizeForAge(sizes, months) {
  return sizes.find((size) => months >= size.minMonths && months < size.maxMonths) ?? sizes[sizes.length - 1];
}

/** size for height (preferred) or weight; null when neither is given */
export function sizeForMeasurements(sizes, { heightCm, weightKg }) {
  if (heightCm) return sizes.find((size) => heightCm < size.heightCm[1]) ?? sizes[sizes.length - 1];
  if (weightKg) return sizes.find((size) => weightKg < size.weightKg[1]) ?? sizes[sizes.length - 1];
  return null;
}

/** "مش متأكدة" → the measurement-based size when we have one, otherwise the age-based size */
export function suggestedSize(sizes, profile, now = new Date()) {
  return sizeForMeasurements(sizes, profile) ?? sizeForAge(sizes, ageInMonths(profile, now));
}

/** The size the child wears now: the one the parent chose, or our suggestion */
export function currentSizeOf(sizes, profile, now = new Date()) {
  return sizes.find((size) => size.key === profile.currentSize) ?? suggestedSize(sizes, profile, now);
}

/**
 * The child's size plan:
 * { current, known (parent chose the size), age, timeline: [{ size, date, monthsAway }], measurement }
 * timeline = the next 3 sizes. A child wearing a size ahead of their age is treated as having just started it;
 * one older than the size's range needs the next size now.
 * measurement: "next" (height/weight already in the next size), "near" (close to it) or null.
 */
export function growthPlan(sizes, profile, now = new Date()) {
  const age = ageInMonths(profile, now);
  const current = currentSizeOf(sizes, profile, now);
  const index = indexOf(sizes, current.key);
  // where the child is inside the current size's age range
  const effectiveAge = Math.min(Math.max(age, current.minMonths), current.maxMonths - 0.25);

  const timeline = sizes.slice(index + 1, index + 4).map((size) => {
    const monthsAway = Math.max(0, size.minMonths - effectiveAge);
    const date = new Date(now.getFullYear(), now.getMonth(), 1);
    date.setMonth(date.getMonth() + Math.round(monthsAway));
    return { size, date, monthsAway };
  });

  let measurement = null;
  const measured = sizeForMeasurements(sizes, profile);
  if (measured && indexOf(sizes, measured.key) > index) measurement = "next";
  else if (profile.heightCm) {
    const [from, to] = current.heightCm;
    if (profile.heightCm >= to - (to - from) * NEAR_NEXT_SHARE) measurement = "near";
  } else if (profile.weightKg) {
    const [from, to] = current.weightKg;
    if (profile.weightKg >= to - (to - from) * NEAR_NEXT_SHARE) measurement = "near";
  }

  return { current, known: Boolean(profile.currentSize), age, timeline, measurement };
}

/** size key → the children wearing it now, for "مقاس يوسف" highlights */
export function childrenBySize(sizes, profiles, now = new Date()) {
  const map = new Map();
  for (const profile of profiles) {
    const key = currentSizeOf(sizes, profile, now).key;
    map.set(key, [...(map.get(key) ?? []), profile]);
  }
  return map;
}
