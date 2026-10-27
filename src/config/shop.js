// Shop contact details, social links and payment details — change them here only.
// TODO: real data from the shop. Anything left null is simply not shown
// (social links fall back to the contact page, the WhatsApp button shows "soon").
export const shopInfo = {
  whatsappNumber: null, // TODO: international format without "+", e.g. "2010XXXXXXXX"
  phone: null,          // TODO: e.g. "010XXXXXXXX"
  email: null,          // TODO: e.g. "hello@dudukids.com"
  instagram: null,      // TODO: Instagram page URL
  facebook: null,       // TODO: Facebook page URL
  workingHours: null,   // TODO: e.g. { ar: "كل يوم من ١٠ الصبح لـ ١٠ بالليل", en: "Every day, 10am – 10pm" }
  address: null,        // TODO: shop / pickup address if there is one, e.g. { ar: "...", en: "..." }
};

// Exchange & returns rules, used by the product page, the returns page and the FAQ.
// TODO: confirm every number with the shop.
export const policies = {
  exchangeDays: 14, // days after delivery to ask for an exchange or return
  refundDays: 7,    // days to send the money back after the piece arrives back at the shop
};

/** WhatsApp chat link with a ready message, or null while the number is missing */
export const whatsappLink = (message = "") =>
  shopInfo.whatsappNumber ? `https://wa.me/${shopInfo.whatsappNumber}${message ? `?text=${encodeURIComponent(message)}` : ""}` : null;

// Payment methods that need the shop's own accounts.
// note: shown under the method at checkout. TODO: confirm the flow with the shop
// and fill in the wallet number / InstaPay address before launch.
export const paymentDetails = {
  "vodafone-cash": {
    number: null, // TODO: Vodafone Cash wallet number, e.g. "010XXXXXXXX"
    note: {
      ar: "هنبعتلك رقم المحفظة على واتساب بعد ما نأكد الطلب.",
      en: "We'll send the wallet number on WhatsApp after confirming.",
    },
  },
  instapay: {
    address: null, // TODO: InstaPay address, e.g. "dudukids@instapay"
    note: {
      ar: "هنبعتلك عنوان الدفع على واتساب بعد ما نأكد الطلب.",
      en: "We'll send the payment address on WhatsApp after confirming.",
    },
  },
};

// "دودو تاني": clothes the child outgrew → store credit.
// TODO: every rule below is waiting for the shop. While creditPerPiece values are null, the page says
// "قيمة الرصيد بتتحدد بعد ما نشوف الهدوم" instead of showing amounts.
export const duduAgainRules = {
  // EGP of store credit per piece, by condition. TODO: set with the shop, e.g. { "like-new": 80, good: 50, used: 25 }
  creditPerPiece: { "like-new": null, good: null, used: null },
  minPieces: null, // TODO: smallest pickup the shop accepts (null = no minimum shown)
  creditValidMonths: null, // TODO: how long the credit can be used
};
