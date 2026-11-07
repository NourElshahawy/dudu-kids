// Shop contact details, social links and payment details — change them here only.
// TODO: real data from the shop. Anything left null is simply not shown
// (social links fall back to the contact page, the WhatsApp button shows "soon").
export const shopInfo = {
  name: { ar: "دودو كيدز", en: "dudu kids" },
  // Orders are confirmed on this number (checkout opens WhatsApp with the order written out), plus the
  // footer, contact page, product page and legal pages. Until it is a real number (digits only) every
  // WhatsApp button stays hidden / "soon" and checkout just saves the order.
  whatsappNumber: "201065801252", // TODO: shop's real WhatsApp number — international format without "+", e.g. "2010XXXXXXXX"
  phone: "201065801252",          // TODO: e.g. "010XXXXXXXX"
  email: "info@dudukids.com",          // TODO: e.g. "hello@dudukids.com"
  instagram: "https://www.instagram.com/dudukids/",      // TODO: Instagram page URL
  facebook: "https://www.facebook.com/dudukids/",       // TODO: Facebook page URL
  workingHours: { ar: "كل يوم من ١٠ الصبح لـ ١٠ بالليل", en: "Every day, 10am – 10pm" },   // TODO: e.g. { ar: "كل يوم من ١٠ الصبح لـ ١٠ بالليل", en: "Every day, 10am – 10pm" }
  address: "123 Main St, Anytown, USA",        // TODO: shop / pickup address if there is one, e.g. { ar: "...", en: "..." }
};

// Exchange & returns rules, used by the product page, the returns page and the FAQ.
// TODO: confirm every number with the shop.
export const policies = {
  exchangeDays: 14, // days after delivery to ask for an exchange or return
  refundDays: 7,    // days to send the money back after the piece arrives back at the shop
};

/** The shop's WhatsApp number, or null while it is still the placeholder */
export const shopWhatsapp = /^\d{8,15}$/.test(shopInfo.whatsappNumber ?? "") ? shopInfo.whatsappNumber : null;

/** WhatsApp chat link with a ready message, or null while the number is missing */
export const whatsappLink = (message = "") =>
  shopWhatsapp ? `https://wa.me/${shopWhatsapp}${message ? `?text=${encodeURIComponent(message)}` : ""}` : null;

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

// "دودو تاني": clothes the child outgrew → donated to children in need through trusted Egyptian charities,
// and the mom gets points. Nothing is resold.
// TODO: every rule below is waiting for the shop. None of them is shown to customers yet: the site only says
// "هتاخدي نقط على هدومك، وهنعرّفك بعددها لما نتواصل معاكي".
export const duduAgainRules = {
  pointsPerPiece: null, // TODO: points per accepted piece (the same for every piece, whatever its condition)
  minPieces: null, // TODO: smallest pickup the shop accepts
  pointsValidMonths: null, // TODO: how long the points can be used, and what they can be used for
};

// Charities the clothes go to, shown on the دودو تاني page only once the list has names.
// TODO: real names from the shop, e.g. { ar: "جمعية ...", en: "... Association" }
export const duduAgainCharities = [];
