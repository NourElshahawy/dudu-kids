// The shop sells by age (newborn to 12 years). Order matters: each size is followed by the next one up.
// Arabic ranges are wrapped in \u2066\u202D … \u202C\u2069 (an isolated left-to-right run) so "٠-٣" always
// reads 0 → 3 and never swaps places with the text around it (works in <option> too, where <bdi> can't be used).
// minMonths / maxMonths = the child's age range for the size (used by "دودو بيكبر معاك").
// TODO: confirm with the shop — every height / weight range below is a placeholder.
export const sizes = [
  { key: "0-3m",   label: { ar: "\u2066\u202D٠-٣\u202C\u2069 شهور",  en: "0-3 months" },  minMonths: 0,  maxMonths: 3,  heightCm: [50, 62],   weightKg: [3, 6] },
  { key: "3-6m",   label: { ar: "\u2066\u202D٣-٦\u202C\u2069 شهور",  en: "3-6 months" },  minMonths: 3,  maxMonths: 6,  heightCm: [62, 68],   weightKg: [6, 8] },
  { key: "6-9m",   label: { ar: "\u2066\u202D٦-٩\u202C\u2069 شهور",  en: "6-9 months" },  minMonths: 6,  maxMonths: 9,  heightCm: [68, 74],   weightKg: [8, 9] },
  { key: "9-12m",  label: { ar: "\u2066\u202D٩-١٢\u202C\u2069 شهر",  en: "9-12 months" }, minMonths: 9,  maxMonths: 12, heightCm: [74, 80],   weightKg: [9, 10] },
  { key: "12-18m", label: { ar: "\u2066\u202D١٢-١٨\u202C\u2069 شهر", en: "12-18 months" }, minMonths: 12, maxMonths: 18, heightCm: [80, 86],   weightKg: [10, 11.5] },
  { key: "18-24m", label: { ar: "\u2066\u202D١٨-٢٤\u202C\u2069 شهر", en: "18-24 months" }, minMonths: 18, maxMonths: 24, heightCm: [86, 92],   weightKg: [11.5, 13] },
  { key: "2y",     label: { ar: "سنتين",     en: "2 years" },     minMonths: 24, maxMonths: 36, heightCm: [92, 98],   weightKg: [13, 15] },
  { key: "3y",     label: { ar: "٣ سنين",    en: "3 years" },     minMonths: 36, maxMonths: 48, heightCm: [98, 104],  weightKg: [15, 17] },
  { key: "4y",     label: { ar: "٤ سنين",    en: "4 years" },     minMonths: 48, maxMonths: 60, heightCm: [104, 110], weightKg: [17, 19] },
  { key: "5y",     label: { ar: "٥ سنين",    en: "5 years" },     minMonths: 60, maxMonths: 72, heightCm: [110, 116], weightKg: [19, 21] },
  { key: "6y",     label: { ar: "٦ سنين",    en: "6 years" },     minMonths: 72, maxMonths: 84, heightCm: [116, 122], weightKg: [21, 24] },
  // TODO: confirm with the shop — placeholder height / weight ranges for 7-12 years
  { key: "7y",     label: { ar: "٧ سنين",    en: "7 years" },     minMonths: 84,  maxMonths: 96,  heightCm: [122, 128], weightKg: [24, 27] },
  { key: "8y",     label: { ar: "٨ سنين",    en: "8 years" },     minMonths: 96,  maxMonths: 108, heightCm: [128, 134], weightKg: [27, 30] },
  { key: "9y",     label: { ar: "٩ سنين",    en: "9 years" },     minMonths: 108, maxMonths: 120, heightCm: [134, 140], weightKg: [30, 34] },
  { key: "10y",    label: { ar: "١٠ سنين",   en: "10 years" },    minMonths: 120, maxMonths: 132, heightCm: [140, 146], weightKg: [34, 38] },
  { key: "11y",    label: { ar: "١١ سنة",    en: "11 years" },    minMonths: 132, maxMonths: 144, heightCm: [146, 152], weightKg: [38, 43] },
  { key: "12y",    label: { ar: "١٢ سنة",    en: "12 years" },    minMonths: 144, maxMonths: 156, heightCm: [152, 158], weightKg: [43, 48] },
];
