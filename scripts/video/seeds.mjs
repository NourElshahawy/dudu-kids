// Fake demo data for the video (localStorage, written before the app starts).
// Child "يوسف", baby "ليلى", parent "منى". Keys are the app's own ("dudu:" + key, JSON values).

export const youssef = {
  id: "kid-youssef",
  name: "يوسف",
  sex: "boy",
  birthMonth: 7,
  birthYear: 2026,
  currentSize: "3-6m",
  heightCm: 63,
  weightKg: 6.5,
  reminder: "whatsapp",
  restockReminder: false,
  createdAt: "2026-10-01T09:00:00.000Z",
};

export const mona = {
  id: "user-mona",
  name: "منى أحمد",
  email: "mona@example.com",
  phone: "01001234567",
  createdAt: "2026-10-01T09:00:00.000Z",
  passwordHash: "demo",
};

const monaAddress = {
  id: "addr-home",
  label: "البيت",
  governorate: "cairo",
  city: "مدينة نصر",
  street: "شارع عباس العقاد",
  building: "12",
  floor: "3",
  apartment: "7",
  landmark: null,
  isDefault: true,
};

export const LIST_ID = "leila26a";

/** Leila's sebou list, owned by this device; `reserved` = item ids already bought (with the giver) */
export function giftList(reserved = { g1: "تيتا" }) {
  const item = (id, productId, size, quantity = 1) => {
    const giver = reserved[id];
    return {
      id,
      productId,
      size,
      quantity,
      reservedQuantity: giver ? quantity : 0,
      reservations: giver ? [{ giverName: giver, orderId: `seed-${id}`, quantity, date: "2026-10-27T10:00:00.000Z" }] : [],
    };
  };
  return {
    "gift-lists": {
      [LIST_ID]: {
        id: LIST_ID,
        ownerToken: "tok-leila",
        babyName: "ليلى",
        parentName: "منى",
        sebouDate: "2026-11-04",
        message: "أهلًا بيكم في سبوع ليلى 💜 اختاروا هديتكم من هنا",
        deliveryAddress: { governorate: "cairo", city: "مدينة نصر", street: "شارع عباس العقاد", building: "12", floor: "3", apartment: "7", landmark: null },
        items: [
          item("g1", "snowsuit-floral-bunny", "0-3m"),
          item("g2", "romper-floral-pink", "0-3m", 2),
          item("g3", "romper-gray-sailor", "0-3m"),
          item("g4", "snowsuit-floral-bunny", "3-6m"),
          item("g5", "romper-floral-pink", "3-6m"),
          item("g6", "romper-gray-sailor", "6-9m"),
        ],
        createdAt: "2026-10-25T09:00:00.000Z",
        updatedAt: "2026-10-27T10:00:00.000Z",
      },
    },
    "gift-lists-owned": { [LIST_ID]: "tok-leila" },
  };
}

export const loggedIn = {
  "mock-users": [mona],
  session: { userId: mona.id },
  [`addresses:${mona.id}`]: [monaAddress],
};

export const withChild = { "child-profiles": [youssef] };

/** keys → "dudu:" keys, as the recorder expects */
export const seed = (...parts) =>
  Object.fromEntries(parts.flatMap((part) => Object.entries(part)).map(([key, value]) => [`dudu:${key}`, value]));
