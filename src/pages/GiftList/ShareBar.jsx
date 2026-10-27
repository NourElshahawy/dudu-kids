import { useEffect, useState } from "react";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { giftListSharePath } from "@/services/giftLists.js";
import { giftListTitle } from "@/utils/giftList.js";
import "./ShareBar.css";

const COPIED_MS = 2000;

/** Owner only: send the list on WhatsApp or copy its link */
export default function ShareBar({ list }) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const url = `${window.location.origin}${giftListSharePath(list)}`;
  const message = t("giftList.share.message", { title: giftListTitle(list, t), url });

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // older browsers / no permission: select the link so it can be copied by hand
      window.prompt(t("giftList.share.copyPrompt"), url);
    }
    setCopied(true);
  };

  return (
    <section className="share-bar" aria-labelledby="share-bar-title">
      <h2 id="share-bar-title" className="share-bar-title">{t("giftList.share.title")}</h2>
      <div className="share-bar-actions">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(message)}`}
          className="button share-bar-whatsapp"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span aria-hidden="true">💬</span> {t("giftList.share.whatsapp")}
        </a>
        <button type="button" className="button button-secondary" onClick={copy}>
          <span aria-hidden="true">🔗</span> {t("giftList.share.copy")}
        </button>
      </div>
      <p className="share-bar-status" role="status">{copied && t("giftList.share.copied")}</p>
    </section>
  );
}
