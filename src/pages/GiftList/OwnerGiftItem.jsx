import { useLanguage } from "@/context/LanguageContext.jsx";
import { smallImage } from "@/utils/image.js";
import "./OwnerGiftItem.css";

/** Owner view of one gift: photo, name, size, "1 of 2 taken" and who reserved it */
export default function OwnerGiftItem({ item, product, sizeLabel }) {
  const { t, localize, formatNumber } = useLanguage();
  const done = item.reservedQuantity >= item.quantity;
  const percent = Math.round((item.reservedQuantity / item.quantity) * 100);
  const givers = item.reservations.map((reservation) => reservation.giverName).filter(Boolean);

  return (
    <li className={`owner-gift-item ${done ? "owner-gift-item-done" : ""}`}>
      <img src={smallImage(product.images[0])} alt="" loading="lazy" className="owner-gift-item-image" />
      <div className="owner-gift-item-text">
        <span className="owner-gift-item-name">{localize(product.name)}</span>
        <span className="owner-gift-item-meta">
          {t("product.size")}: {sizeLabel(item.size)} · {t("product.quantity")}: {formatNumber(item.quantity)}
        </span>
        <span className="owner-gift-item-progress">
          <span className="owner-gift-item-bar" aria-hidden="true">
            <span style={{ inlineSize: `${percent}%` }} />
          </span>
          {t("giftList.owner.progress", { taken: formatNumber(item.reservedQuantity), total: formatNumber(item.quantity) })}
        </span>
        {givers.length > 0 && (
          <span className="owner-gift-item-givers">🎁 {t("giftList.owner.from", { names: givers.join("، ") })}</span>
        )}
      </div>
    </li>
  );
}
