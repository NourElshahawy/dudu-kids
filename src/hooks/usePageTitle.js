import { useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext.jsx";

function setMetaDescription(content) {
  let tag = document.querySelector('meta[name="description"]');
  if (!tag) {
    tag = document.createElement("meta");
    tag.name = "description";
    document.head.append(tag);
  }
  tag.content = content;
}

/**
 * Sets document.title ("<title> | dudu kids") and the meta description.
 * usePageTitle("pages.cart") reads title/description from the locale files;
 * pass `override` for dynamic pages: usePageTitle("pages.product", { title: name, description }).
 */
export default function usePageTitle(pageKey, override = {}) {
  const { t } = useLanguage();
  const title = override.title ?? t(`${pageKey}.title`);
  const description = override.description ?? t(`${pageKey}.description`);

  useEffect(() => {
    document.title = `${title} | ${t("common.brand")}`;
    setMetaDescription(description);
  }, [title, description, t]);
}
