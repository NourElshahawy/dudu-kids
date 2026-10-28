import { useCallback, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "@/context/CartContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { isSizeInStock, isSoldOut } from "@/utils/product.js";
import { CARD_SIZES, productImageProps } from "@/utils/image.js";
import FavoriteButton from "@/components/FavoriteButton/FavoriteButton.jsx";
import ProductPrice from "@/components/ProductPrice/ProductPrice.jsx";
import QuickSizePicker from "@/components/QuickSizePicker/QuickSizePicker.jsx";
import "./ProductCard.css";


// Quick add always adds a size: one size → straight in, several → a small picker on the card.
// quickSize ("دودو بيكبر معاك"): that size is added in one tap and shown on the card.
// headingLevel: the card title's level (one below the heading of the section the grid is in)
// priority: a card at the top of the page (not lazy-loaded; "high" = the first ones, likely the LCP)
export default function ProductCard({ product, quickSize = null, quickSizeLabel = null, headingLevel = 3, priority = null }) {
  const { addToCart } = useCart();
  const { t, localize } = useLanguage();
  const imageRef = useRef(null);
  const addButtonRef = useRef(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const name = localize(product.name);
  const soldOut = isSoldOut(product);
  const url = `/product/${product.slug}`;
  const Heading = `h${headingLevel}`;
  const hasOneSize = product.sizes.length === 1;
  const directSize = quickSize && isSizeInStock(product, quickSize) ? quickSize : hasOneSize ? product.sizes[0] : null;

  const addSize = (size) => {
    setPickerOpen(false);
    addToCart(product, imageRef.current, { size });
  };
  const closePicker = useCallback(() => setPickerOpen(false), []);

  const handleAddClick = () => {
    if (directSize) addSize(directSize);
    else setPickerOpen((open) => !open);
  };

  return (
    <article className="product-card" data-category={product.category}>
      <div className="product-card-media">
        <Link to={url} tabIndex={-1} aria-hidden="true" className="product-card-image-link">
          <img ref={imageRef} {...productImageProps(product.images[0], CARD_SIZES)} alt="" loading={priority ? "eager" : "lazy"} fetchPriority={priority === "high" ? "high" : undefined} decoding="async" />
        </Link>
        <FavoriteButton productId={product.id} productName={name} className="product-card-favorite" />
        {soldOut && <span className="product-card-badge">{t("product.soldOut")}</span>}
        {pickerOpen && (
          <QuickSizePicker product={product} onPick={addSize} onClose={closePicker} toggleRef={addButtonRef} />
        )}
      </div>

      <div className="product-card-info">
        <Heading className="product-card-name">
          <Link to={url}>{name}</Link>
        </Heading>
        <ProductPrice price={product.price} compareAtPrice={product.compareAtPrice} />
        {directSize && quickSizeLabel && <span className="product-card-size">{quickSizeLabel}</span>}
      </div>

      <button
        ref={addButtonRef}
        type="button"
        className="product-card-add"
        onClick={handleAddClick}
        disabled={soldOut}
        aria-label={directSize && quickSizeLabel ? `${t("product.addNamedToCart", { name })} — ${quickSizeLabel}` : t("product.addNamedToCart", { name })}
        aria-haspopup={directSize ? undefined : "dialog"}
        aria-expanded={directSize ? undefined : pickerOpen}
      >
        <span aria-hidden="true">{pickerOpen ? "×" : "+"}</span>
      </button>
    </article>
  );
}
