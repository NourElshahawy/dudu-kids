import { Link } from "react-router-dom";
import { maxQuantity, useCart } from "@/context/CartContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { getSizes } from "@/services/catalog.js";
import useAsync from "@/hooks/useAsync.js";
import { isSizeInStock } from "@/utils/product.js";
import { smallImage } from "@/utils/image.js";
import { giftTagText } from "@/utils/giftList.js";
import QuantityStepper from "@/components/QuantityStepper/QuantityStepper.jsx";
import "./CartLine.css";

/** One basket line: picture, name, size (or "اختاري المقاس"), quantity, remove, line total */
export default function CartLine({ item, onNavigate }) {
  const { product, size, quantity } = item;
  const { updateQuantity, removeItem, setItemSize } = useCart();
  const { t, localize, formatPrice } = useLanguage();
  const sizes = useAsync(getSizes);
  const name = localize(product.name);
  const url = `/product/${product.slug}`;
  const sizeLabel = (key) => localize(sizes.data?.find((entry) => entry.key === key)?.label) || key;
  const productSizes = (sizes.data ?? []).filter((entry) => product.sizes.includes(entry.key));
  // the chosen colour, shown only when the piece comes in more than one
  const color = product.colors.length > 1 ? product.colors.find((entry) => entry.key === item.color) : null;

  return (
    <li className="cart-line" data-category={product.category}>
      <Link to={url} className="cart-line-image" onClick={onNavigate} tabIndex={-1} aria-hidden="true">
        <img src={smallImage(product.images[0])} alt="" loading="lazy" />
      </Link>

      <div className="cart-line-body">
        <div className="cart-line-heading">
          <Link to={url} className="cart-line-name" onClick={onNavigate}>{name}</Link>
          {product.price != null && <p className="cart-line-total">{formatPrice(product.price * quantity)}</p>}
        </div>

        {item.gift && (
          <p className="cart-line-gift">
            <span aria-hidden="true">🎁</span> {giftTagText(item.gift, t)}
          </p>
        )}

        {size ? (
          <p className="cart-line-size">
            {t("product.size")}: <bdi>{sizeLabel(size)}</bdi>
            {color && <> · {t("product.color")}: {localize(color.name)}</>}
          </p>
        ) : (
          <label className="cart-line-size-choice">
            <span className="visually-hidden">{t("cart.chooseSizeFor", { name })}</span>
            <select value="" onChange={(event) => setItemSize(item.key, event.target.value)} aria-invalid="true">
              <option value="" disabled>{t("cart.chooseSize")}</option>
              {productSizes.map((entry) => {
                const inStock = isSizeInStock(product, entry.key);
                return (
                  <option key={entry.key} value={entry.key} disabled={!inStock}>
                    {localize(entry.label)}{inStock ? "" : ` — ${t("product.soldOut")}`}
                  </option>
                );
              })}
            </select>
          </label>
        )}

        <div className="cart-line-controls">
          <QuantityStepper
            value={quantity}
            max={maxQuantity(item)}
            onChange={(next) => updateQuantity(item.key, next)}
            label={t("cart.quantityFor", { name })}
          />
          <button type="button" className="cart-line-remove" onClick={() => removeItem(item.key)} aria-label={t("cart.removeNamed", { name })}>
            {t("cart.remove")}
          </button>
        </div>
      </div>
    </li>
  );
}
