import { useLanguage } from "@/context/LanguageContext.jsx";
import "./ProductPrice.css";

/** Price, with the old price crossed out when there is one. Renders nothing without a price. */
export default function ProductPrice({ price, compareAtPrice, large = false }) {
  const { formatPrice } = useLanguage();
  if (price == null) return null;
  const onSale = compareAtPrice != null && compareAtPrice > price;

  return (
    <p className={`product-price ${large ? "product-price-large" : ""}`}>
      <span>{formatPrice(price)}</span>
      {onSale && <del className="product-price-old">{formatPrice(compareAtPrice)}</del>}
    </p>
  );
}
