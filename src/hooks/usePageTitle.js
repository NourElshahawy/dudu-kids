import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { absoluteUrl } from "@/config/site.js";

/** <meta name|property="key" content="…"> — creates the tag when it's missing */
function setMeta(attribute, key, content) {
  let tag = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attribute, key);
    document.head.append(tag);
  }
  tag.setAttribute("content", content);
}

function setCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.append(link);
  }
  link.href = href;
}

/**
 * Sets document.title ("<title> | dudu kids"), the meta description, the share tags (og / twitter) and the
 * canonical link (this path on SITE_URL, without filters or other query strings).
 * usePageTitle("pages.cart") reads title/description from the locale files;
 * pass `override` for dynamic pages: usePageTitle("pages.product", { title: name, description }).
 * Note: crawlers don't run JavaScript — the share tags they see come from index.html (and middleware.js
 * for gift lists). Updating them here keeps the browser's own copy in step.
 */
export default function usePageTitle(pageKey, override = {}) {
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const title = override.title ?? t(`${pageKey}.title`);
  const description = override.description ?? t(`${pageKey}.description`);

  useEffect(() => {
    const fullTitle = `${title} | ${t("common.brand")}`;
    const url = absoluteUrl(pathname);
    document.title = fullTitle;
    setMeta("name", "description", description);
    setMeta("property", "og:title", fullTitle);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", url);
    setMeta("name", "twitter:title", fullTitle);
    setMeta("name", "twitter:description", description);
    setCanonical(url);
  }, [title, description, pathname, t]);
}
