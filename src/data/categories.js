// Each balloon = one shop category.
// type "collection" = not a real category: it is built from products that carry `tag`.
// x / y = where the balloon knot sits in the mascot stage (1200 x 1907 units)
export const categories = [
  {
    key: "newborn",
    type: "category",
    color: "lavender",
    name: { ar: "حديثي الولادة", en: "Newborn" },
    description: {
      ar: "أول لبس لأحلى بيبي: أفرولات ناعمة ودافية من أول يوم.",
      en: "First outfits for the sweetest babies: soft, warm rompers from day one.",
    },
    x: 560, y: 560, swayDuration: 3.1, swayDelay: 0,
  },
  {
    key: "girls",
    type: "category",
    color: "peach",
    name: { ar: "بنات", en: "Girls" },
    description: {
      ar: "جواكت وأطقم بألوان هادية لأحلى بنات.",
      en: "Jackets and sets in soft colours for little girls.",
    },
    x: 770, y: 400, swayDuration: 2.7, swayDelay: -1.2,
  },
  {
    key: "boys",
    type: "category",
    color: "blue",
    name: { ar: "ولاد", en: "Boys" },
    description: {
      ar: "جواكت دافية وبناطيل مريحة للعب والخروج.",
      en: "Warm jackets and comfy trousers for play and days out.",
    },
    x: 1110, y: 640, swayDuration: 2.9, swayDelay: -0.6,
  },
  {
    key: "gifts",
    type: "collection",
    tag: "gift-set",
    color: "mint",
    name: { ar: "هدايا السبوع", en: "Sebou' gifts" },
    description: {
      ar: "طقم السبوع: قطع مختارة تنفع هدية أو تجهيز للبيبي.",
      en: "The sebou' set: hand-picked pieces for a gift or a new baby's first wardrobe.",
    },
    x: 960, y: 500, swayDuration: 3.4, swayDelay: -2,
  },
];
