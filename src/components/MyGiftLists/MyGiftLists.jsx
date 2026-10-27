import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { getMyGiftLists } from "@/services/giftLists.js";
import useAsync from "@/hooks/useAsync.js";
import { countdownText, giftListTitle } from "@/utils/giftList.js";
import "./MyGiftLists.css";

/**
 * "لستاتي": the gift lists created on this device.
 * compact: a small reminder on the create page (nothing when there are none);
 * otherwise a full card for the account page, with an empty state.
 */
export default function MyGiftLists({ compact = false }) {
  const { t, formatNumber } = useLanguage();
  const lists = useAsync(getMyGiftLists);
  const data = lists.data ?? [];

  if (compact && !data.length) return null;

  return (
    <section className={`my-gift-lists ${compact ? "my-gift-lists-compact" : ""}`} aria-labelledby="my-gift-lists-title">
      <h2 id="my-gift-lists-title" className="my-gift-lists-title">
        {compact ? t("giftList.mine.haveLists") : t("giftList.mine.title")}
      </h2>

      {data.length > 0 ? (
        <ul className="my-gift-lists-items">
          {data.map((list) => {
            const gifts = list.items.reduce((sum, item) => sum + item.quantity, 0);
            const taken = list.items.reduce((sum, item) => sum + item.reservedQuantity, 0);
            return (
              <li key={list.id}>
                <Link to={`/gift-list/${list.id}`} className="my-gift-lists-link">
                  <span aria-hidden="true">🎁</span>
                  <span className="my-gift-lists-text">
                    <span className="my-gift-lists-name">{giftListTitle(list, t)}</span>
                    <span className="my-gift-lists-meta">
                      {countdownText(list.sebouDate, t, formatNumber)} ·{" "}
                      {t("giftList.mine.progress", { taken: formatNumber(taken), total: formatNumber(gifts) })}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        !lists.loading && <p className="my-gift-lists-empty">{t("giftList.mine.empty")}</p>
      )}

      {!compact && (
        <>
          <Link to="/gift-list/new" className="button button-secondary my-gift-lists-new">{t("giftList.mine.create")}</Link>
          <p className="my-gift-lists-note">{t("giftList.mine.deviceNote")}</p>
        </>
      )}
    </section>
  );
}
