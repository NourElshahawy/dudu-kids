import { policies, shopInfo } from "@/config/shop.js";

/** "واتساب 2010…، إيميل …" from config/shop.js, or the contact-page fallback while it's empty */
export function contactLine(t) {
  const channels = [
    shopInfo.whatsappNumber && `${t("legal.channels.whatsapp")} +${shopInfo.whatsappNumber}`,
    shopInfo.phone && `${t("legal.channels.phone")} ${shopInfo.phone}`,
    shopInfo.email && `${t("legal.channels.email")} ${shopInfo.email}`,
  ].filter(Boolean);
  return channels.length ? channels.join("، ") : t("legal.contactFallback");
}

/** numbers the terms share with the returns and shipping pages (one source each) */
export function termsParams(t, { tn, formatNumber, formatPrice }, governorates) {
  const fees = governorates.map((entry) => entry.fee);
  const days = governorates.flatMap((entry) => entry.days);

  return {
    exchangeDays: tn("plural.days", policies.exchangeDays),
    refundDays: tn("plural.days", policies.refundDays),
    minFee: formatPrice(Math.min(...fees)),
    maxFee: formatPrice(Math.max(...fees)),
    minDays: formatNumber(Math.min(...days)),
    maxDays: formatNumber(Math.max(...days)),
    contact: contactLine(t),
  };
}
