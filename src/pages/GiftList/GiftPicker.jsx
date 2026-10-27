import { useEffect, useState } from "react";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { getProducts } from "@/services/products.js";
import { getCategories, getSizes } from "@/services/catalog.js";
import useAsync from "@/hooks/useAsync.js";
import { isSizeInStock } from "@/utils/product.js";
import { productImageProps } from "@/utils/image.js";
import AsyncContent from "@/components/AsyncContent/AsyncContent.jsx";
import ProductPrice from "@/components/ProductPrice/ProductPrice.jsx";
import QuantityStepper from "@/components/QuantityStepper/QuantityStepper.jsx";
import "./GiftPicker.css";

const ADDED_MS = 1600;
const MAX_PER_GIFT = 10;

function GiftPickerCard({ product, sizes, inList, onAdd }) {
  const { t, localize, formatNumber } = useLanguage();
  const name = localize(product.name);
  const inStockSizes = sizes.filter((size) => product.sizes.includes(size.key) && isSizeInStock(product, size.key));
  const [size, setSize] = useState(inStockSizes[0]?.key ?? "");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const max = size ? Math.min(MAX_PER_GIFT, product.stock[size]) : 1;

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), ADDED_MS);
    return () => clearTimeout(timer);
  }, [added]);

  const add = () => {
    onAdd({ product, size, quantity });
    setAdded(true);
    setQuantity(1);
  };

  return (
    <li className="gift-picker-card" data-category={product.category}>
      <img {...productImageProps(product.images[0], "(max-width: 600px) 45vw, 220px")} alt="" loading="lazy" className="gift-picker-image" />
      <div className="gift-picker-info">
        <h3 className="gift-picker-name">{name}</h3>
        <ProductPrice price={product.price} compareAtPrice={product.compareAtPrice} />
      </div>

      {inStockSizes.length === 0 ? (
        <p className="gift-picker-sold-out">{t("product.soldOut")}</p>
      ) : (
        <div className="gift-picker-controls">
          <label className="gift-picker-size">
            <span className="visually-hidden">{t("cart.chooseSizeFor", { name })}</span>
            <select
              value={size}
              onChange={(event) => {
                setSize(event.target.value);
                setQuantity(1);
              }}
            >
              {inStockSizes.map((entry) => (
                <option key={entry.key} value={entry.key}>{localize(entry.label)}</option>
              ))}
            </select>
          </label>
          <QuantityStepper value={quantity} onChange={setQuantity} max={max} label={t("cart.quantityFor", { name })} />
          <button type="button" className="button button-primary gift-picker-add" onClick={add} aria-label={t("giftList.picker.addNamed", { name })}>
            {added ? t("giftList.picker.added") : t("giftList.picker.add")}
          </button>
          {inList > 0 && !added && (
            <p className="gift-picker-in-list">{t("giftList.picker.inList", { count: formatNumber(inList) })}</p>
          )}
        </div>
      )}
    </li>
  );
}

/**
 * Products to add to a gift list: category chips (newborn first) + small cards with size and quantity.
 * chosen: the list's items so far ({ productId, quantity }); onAdd({ product, size, quantity })
 */
export default function GiftPicker({ chosen, onAdd }) {
  const { t, localize } = useLanguage();
  const [category, setCategory] = useState("newborn");
  const categories = useAsync(getCategories);
  const sizes = useAsync(getSizes);
  const products = useAsync(() => getProducts({ category: category === "all" ? undefined : category }), [category]);
  const chips = [...(categories.data ?? []).map((entry) => ({ key: entry.key, label: localize(entry.name) })), { key: "all", label: t("giftList.picker.all") }];
  const inList = (productId) => chosen.filter((item) => item.productId === productId).reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="gift-picker">
      <div className="gift-picker-chips" role="group" aria-label={t("nav.categories")}>
        {chips.map((chip) => (
          <button
            key={chip.key}
            type="button"
            className="gift-picker-chip"
            aria-pressed={category === chip.key}
            onClick={() => setCategory(chip.key)}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* cards need the sizes too: wait for both */}
      <AsyncContent state={{ ...products, data: sizes.data ? products.data : undefined }}>
        {(list) => (
          <ul className="gift-picker-grid">
            {list.map((product) => (
              <GiftPickerCard key={product.id} product={product} sizes={sizes.data} inList={inList(product.id)} onAdd={onAdd} />
            ))}
          </ul>
        )}
      </AsyncContent>
    </div>
  );
}
