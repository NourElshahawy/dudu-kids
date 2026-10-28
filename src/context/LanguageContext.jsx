import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import ar from "@/locales/ar.js";
import en from "@/locales/en.js";
import { readStorage, writeStorage } from "@/utils/storage.js";

const DICTIONARIES = { ar, en };
const LANGUAGES = {
  ar: { dir: "rtl", numberLocale: "ar-EG" },
  en: { dir: "ltr", numberLocale: "en-EG" },
};
const STORAGE_KEY = "language";

const LanguageContext = createContext(null);

const lookup = (dictionary, key) =>
  key.split(".").reduce((node, part) => (node == null ? undefined : node[part]), dictionary);

function initialLanguage() {
  const saved = readStorage(STORAGE_KEY, "ar");
  return LANGUAGES[saved] ? saved : "ar";
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(initialLanguage);
  const { dir, numberLocale } = LANGUAGES[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    writeStorage(STORAGE_KEY, lang);
  }, [lang, dir]);

  /** t("nav.cart"), t("basket.label", { count: 3 }) — falls back to Arabic, then to the key. */
  const t = useCallback(
    (key, params) => {
      const text = lookup(DICTIONARIES[lang], key) ?? lookup(ar, key) ?? key;
      if (!params || typeof text !== "string") return text;
      return text.replace(/\{(\w+)\}/g, (match, name) => (name in params ? params[name] : match));
    },
    [lang]
  );

  const value = useMemo(() => {
    const formatNumber = (number) => number.toLocaleString(numberLocale);
    const pluralRules = new Intl.PluralRules(lang);
    return {
      lang,
      dir,
      setLanguage: setLang,
      toggleLanguage: () => setLang((current) => (current === "ar" ? "en" : "ar")),
      t,
      /**
       * A count with the right plural: tn("plural.pieces", 3) → "٣ قطع", 1 → "قطعة واحدة", 11 → "١١ قطعة".
       * The locale entry is { one, two, few, many, other } (Arabic) or { one, other } (English).
       */
      tn: (key, count) => {
        const forms = lookup(DICTIONARIES[lang], key) ?? lookup(ar, key) ?? {};
        const form = forms[pluralRules.select(count)] ?? forms.other ?? key;
        return form.replace("{count}", formatNumber(count));
      },
      formatNumber,
      /**
       * "٠-٣" / "1-3": a number range that always reads from → to and never swaps with the text around it
       * (Arabic: an isolated left-to-right run — same as the size labels in data/sizes.js).
       */
      formatRange: (from, to, separator = "-") =>
        lang === "ar" ? `\u2066\u202D${formatNumber(from)}${separator}${formatNumber(to)}\u202C\u2069` : `${formatNumber(from)}${separator}${formatNumber(to)}`,
      /** "٢٧ أكتوبر ٢٠٢٦" / "27 Oct 2026" */
      formatDate: (date) => new Intl.DateTimeFormat(numberLocale, { day: "numeric", month: "short", year: "numeric" }).format(new Date(date)),
      /** "مارس ٢٠٢٧" / "March 2027" */
      formatMonth: (date) => new Intl.DateTimeFormat(numberLocale, { month: "long", year: "numeric" }).format(new Date(date)),
      /** month names for a <select>: ["يناير", ...] */
      monthNames: Array.from({ length: 12 }, (_, index) => new Intl.DateTimeFormat(numberLocale, { month: "long" }).format(new Date(2026, index, 15))),
      /** Picks the current language from a { ar, en } object. */
      localize: (field) => (field == null ? "" : field[lang] ?? field.ar),
      // no price yet → empty string (callers simply show nothing)
      formatPrice: (price) => (price == null ? "" : t("common.price", { amount: formatNumber(price) })),
    };
  }, [lang, dir, numberLocale, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export const useLanguage = () => useContext(LanguageContext);
