import { useLanguage } from "@/context/LanguageContext.jsx";
import { getSizes } from "@/services/catalog.js";
import useAsync from "@/hooks/useAsync.js";
import { smallImage } from "@/utils/image.js";
import QuantityStepper from "@/components/QuantityStepper/QuantityStepper.jsx";
import "./GiftItemsEditor.css";

const MAX_PER_GIFT = 10;

/**
 * The gifts in a list, editable: quantity and remove.
 * items: [{ id, product, size, quantity, reservedQuantity }] — bought gifts can't go below what was bought.
 */
export default function GiftItemsEditor({ items, onQuantity, onRemove }) {
  const { t, localize, formatNumber } = useLanguage();
  const sizes = useAsync(getSizes);
  const sizeLabel = (key) => localize(sizes.data?.find((entry) => entry.key === key)?.label) || key;

  return (
    <ul className="gift-items-editor">
      {items.map((item) => {
        const name = localize(item.product.name);
        const taken = item.reservedQuantity ?? 0;
        return (
          <li key={item.id} className="gift-items-editor-row">
            <img src={smallImage(item.product.images[0])} alt="" loading="lazy" className="gift-items-editor-image" />
            <div className="gift-items-editor-text">
              <span className="gift-items-editor-name">{name}</span>
              <span className="gift-items-editor-meta">
                {t("product.size")}: <bdi>{sizeLabel(item.size)}</bdi>
                {taken > 0 && <> · {t("giftList.owner.takenCount", { taken: formatNumber(taken) })}</>}
              </span>
            </div>
            <div className="gift-items-editor-controls">
              <QuantityStepper
                value={item.quantity}
                min={Math.max(1, taken)}
                max={Math.max(MAX_PER_GIFT, taken)}
                onChange={(quantity) => onQuantity(item.id, quantity)}
                label={t("cart.quantityFor", { name })}
              />
              <button
                type="button"
                className="gift-items-editor-remove"
                onClick={() => onRemove(item.id)}
                disabled={taken > 0}
                aria-label={t("giftList.editor.removeNamed", { name })}
                title={taken > 0 ? t("giftList.editor.cantRemove") : undefined}
              >
                {t("cart.remove")}
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
