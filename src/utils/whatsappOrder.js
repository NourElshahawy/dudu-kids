// The order as a WhatsApp message to the shop, and opening WhatsApp with it.
// Temporary: until the shop's system is connected, a sales rep reads this message and confirms the order by hand.
// The message is always Arabic (the shop reads it), whatever language the site is in.
import ar from "@/locales/ar.js";
import en from "@/locales/en.js";
import { shopInfo } from "@/config/shop.js";
import { addressLine } from "@/components/AddressFields/addressForm.js";

const MAX_LENGTH = 1500; // long messages get cut by some phones / the wa.me link
const LOCALES = { ar: { dictionary: ar, numberLocale: "ar-EG" }, en: { dictionary: en, numberLocale: "en-EG" } };

// same lookup + {placeholder} rules as LanguageContext's t(), for one fixed language
function translator(lang) {
  const { dictionary, numberLocale } = LOCALES[lang] ?? LOCALES.ar;
  const lookup = (key) => key.split(".").reduce((node, part) => (node == null ? undefined : node[part]), dictionary);
  const t = (key, params = {}) => String(lookup(key) ?? key).replace(/\{(\w+)\}/g, (match, name) => (name in params ? params[name] : match));
  const number = (value) => value.toLocaleString(numberLocale);
  return {
    t,
    number,
    price: (value) => t("common.price", { amount: number(value) }),
    localize: (field) => (field == null ? "" : field[lang] ?? field.ar),
  };
}

// order number / phone stay one left-to-right run inside the Arabic text
const ltr = (text) => `⁦${text}⁩`;

/**
 * order: from services/orders.js prepareOrder(). sizes / governorates: the lists from the catalog / shipping services.
 * Returns the message text (≤ ~1500 characters: item lines get shorter first, then the list is cut).
 */
export function buildOrderMessage(order, { sizes = [], governorates = [], lang = "ar" } = {}) {
  const { t, number, price, localize } = translator(lang);
  const key = (name) => `whatsappOrder.${name}`;
  const sizeLabel = (size) => localize(sizes.find((entry) => entry.key === size)?.label) || size || "—";
  const governorate = governorates.find((entry) => entry.key === (order.address?.governorate ?? order.shippingGovernorate));

  const itemLine = (item, index, short) => {
    const name = `${localize(item.name)}${item.gift ? ` ${t(key("gift"))}` : ""}`;
    const head = t(key("item"), { index: number(index + 1), name });
    if (short) return `${head} — ${sizeLabel(item.size)} × ${number(item.quantity)}`;
    const details = [
      t(key("size"), { value: sizeLabel(item.size) }),
      item.color && t(key("color"), { value: localize(item.color.name) }),
      t(key("quantity"), { value: number(item.quantity) }),
      item.price != null && t(key("unitPrice"), { value: price(item.price) }),
    ].filter(Boolean);
    return `${head}\n   ${details.join(" · ")}`;
  };

  const address = order.address
    ? [addressLine(order.address, governorate && localize(governorate.name), t), order.address.landmark].filter(Boolean).join(" — ")
    : t(key("giftListAddress"));

  const build = (itemLines) =>
    [
      t(key("greeting"), { shop: localize(shopInfo.name) }),
      t(key("number"), { number: ltr(order.number) }),
      "",
      t(key("items")),
      ...itemLines,
      "",
      order.subtotal != null && t(key("subtotal"), { value: price(order.subtotal) }),
      order.shippingFee != null
        ? t(key("shipping"), { governorate: governorate ? localize(governorate.name) : "", value: price(order.shippingFee) })
        : t(key("shippingLater")),
      order.total != null && t(key("total"), { value: price(order.total) }),
      "",
      t(key("customer")),
      t(key("name"), { value: order.customer.name }),
      t(key("phone"), { value: ltr(order.customer.phone) }),
      order.customer.giverName && t(key("giver"), { value: order.customer.giverName }),
      t(key("address"), { value: address }),
      t(key("payment"), { value: t(`checkout.payment.${order.payment}.name`) }),
      order.notes && t(key("notes"), { value: order.notes }),
      "",
      t(key("closing")),
    ]
      .filter((line) => line !== false && line != null)
      .join("\n");

  const full = build(order.items.map((item, index) => itemLine(item, index, false)));
  if (full.length <= MAX_LENGTH) return full;

  // too long: one short line per piece, then as many pieces as fit + "and N more"
  const short = order.items.map((item, index) => itemLine(item, index, true));
  for (let shown = short.length; shown > 0; shown -= 1) {
    const rest = short.length - shown;
    const message = build(rest ? [...short.slice(0, shown), t(key("more"), { count: number(rest) })] : short);
    if (message.length <= MAX_LENGTH) return message;
  }
  return build([t(key("more"), { count: number(short.length) })]);
}

/** Phones (and tablets): WhatsApp opens in the same tab, so the app takes over. Desktop: a new tab. */
export function isMobileDevice() {
  if (typeof navigator === "undefined") return false;
  if (navigator.userAgentData?.mobile) return true;
  // iPadOS presents itself as a Mac with a touch screen
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
}

/**
 * Opens a wa.me link. Call it straight from the click / submit handler (no await before it),
 * otherwise mobile browsers block it.
 */
export function openWhatsapp(url) {
  if (isMobileDevice()) window.location.assign(url);
  else window.open(url, "_blank", "noopener,noreferrer");
}
