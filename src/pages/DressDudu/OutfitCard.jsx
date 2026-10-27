import { useState } from "react";
import { childSizeFor, useChildSizeMap } from "@/context/ChildProfilesContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { getSizes } from "@/services/catalog.js";
import useAsync from "@/hooks/useAsync.js";
import { smallImage } from "@/utils/image.js";
import Modal from "@/components/Modal/Modal.jsx";
import SizePicker from "@/components/SizePicker/SizePicker.jsx";
import DressableDudu from "./DressableDudu.jsx";
import { wornPieces } from "./outfit.js";

/**
 * "خلصت! 🎈" → Dudu wearing the outfit, every piece with its price and a size picker, the total,
 * and "ماما، اشتريلي ده" (enabled once every piece has a size).
 * Sizes start at the size a child of this parent wears now ("دودو بيكبر معاك"), when the piece has it.
 */
export default function OutfitCard({ open, outfit, anchorOf, onClose, onBuy }) {
  const { t, localize, formatPrice } = useLanguage();
  const sizes = useAsync(getSizes);
  const [chosen, setChosen] = useState({}); // productId → size key
  const pieces = wornPieces(outfit);
  const bySize = useChildSizeMap();
  const sizeOf = (product) => chosen[product.id] ?? childSizeFor(product, bySize);

  const allSized = pieces.every((product) => sizeOf(product));
  const total = pieces.every((product) => product.price != null)
    ? pieces.reduce((sum, product) => sum + product.price, 0)
    : null;

  return (
    <Modal open={open} onClose={onClose} title={t("dressDudu.cardTitle")} wide>
      <div className="outfit-card">
        <div className="outfit-card-dudu">
          <DressableDudu outfit={outfit} anchorOf={anchorOf} label={t("dressDudu.duduWearing")} />
        </div>

        <div className="outfit-card-details">
          <ul className="outfit-card-pieces">
            {pieces.map((product) => (
              <li key={product.id} className="outfit-card-piece" data-category={product.category}>
                <div className="outfit-card-piece-heading">
                  <img src={smallImage(product.images[0])} alt="" />
                  <span className="outfit-card-piece-name">{localize(product.name)}</span>
                  <span className="outfit-card-piece-price">{formatPrice(product.price)}</span>
                </div>
                {sizes.data && (
                  <SizePicker
                    name={`outfit-size-${product.id}`}
                    product={product}
                    sizes={sizes.data}
                    value={sizeOf(product)}
                    onChange={(size) => setChosen((current) => ({ ...current, [product.id]: size }))}
                  />
                )}
              </li>
            ))}
          </ul>

          {total != null && (
            <p className="outfit-card-total">
              <span>{t("cart.total")}</span>
              <strong>{formatPrice(total)}</strong>
            </p>
          )}

          {!allSized && <p className="outfit-card-hint">{t("dressDudu.chooseSizes")}</p>}
          <div className="outfit-card-actions">
            <button
              type="button"
              className="button button-primary outfit-card-buy"
              disabled={!allSized}
              onClick={() => onBuy(pieces.map((product) => ({ product, size: sizeOf(product) })))}
            >
              {t("dressDudu.buy")}
            </button>
            <button type="button" className="button button-secondary" onClick={onClose}>
              {t("dressDudu.again")}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
