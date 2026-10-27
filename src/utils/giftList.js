// Small helpers for "لستة السبوع" (texts come from the locale files through t)

/** "لستة سبوع بيبي ليلى" — the baby's name if there is one, otherwise the parent's */
export const giftListTitle = (list, t) =>
  list.babyName ? t("giftList.titleBaby", { name: list.babyName }) : t("giftList.titleParent", { name: list.parentName });

/** "هدية لستة سبوع بيبي ليلى" — the tag on cart lines and in the checkout summary */
export const giftTagText = (gift, t) =>
  gift.babyName ? t("giftList.cartTagBaby", { name: gift.babyName }) : t("giftList.cartTagParent", { name: gift.parentName });

export const remainingOf = (item) => Math.max(0, item.quantity - item.reservedQuantity);

/** today as "YYYY-MM-DD" in the visitor's own time zone (for <input type="date" min>) */
export function todayISO() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

/** whole days from today to the date (negative = already passed) */
export function daysUntil(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const target = Date.UTC(year, month - 1, day);
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / 86400000);
}

/** "فاضل ٥ أيام" / "السبوع بكرة" / "السبوع النهارده 🎉" / "السبوع عدّى" */
export function countdownText(isoDate, t, formatNumber) {
  const days = daysUntil(isoDate);
  if (days < 0) return t("giftList.countdown.past");
  if (days === 0) return t("giftList.countdown.today");
  if (days === 1) return t("giftList.countdown.tomorrow");
  if (days === 2) return t("giftList.countdown.two");
  // Arabic: ٣-١٠ أيام, ١١+ يوم
  return t(days <= 10 ? "giftList.countdown.few" : "giftList.countdown.many", { count: formatNumber(days) });
}
