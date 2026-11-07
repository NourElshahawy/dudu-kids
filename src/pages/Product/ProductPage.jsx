import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useCart } from "@/context/CartContext.jsx";
import { childSizeFor, useChildSizeMap } from "@/context/ChildProfilesContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { getProductBySlug, getRelatedProducts } from "@/services/products.js";
import { getCategory, getSizes } from "@/services/catalog.js";
import useAsync from "@/hooks/useAsync.js";
import usePageTitle from "@/hooks/usePageTitle.js";
import { isSoldOut } from "@/utils/product.js";
import { policies, whatsappLink } from "@/config/shop.js";
import { absoluteUrl } from "@/config/site.js";
import AsyncContent from "@/components/AsyncContent/AsyncContent.jsx";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumbs.jsx";
import ColorPicker from "@/components/ColorPicker/ColorPicker.jsx";
import FavoriteButton from "@/components/FavoriteButton/FavoriteButton.jsx";
import Modal from "@/components/Modal/Modal.jsx";
import ProductGallery from "@/components/ProductGallery/ProductGallery.jsx";
import ProductGrid from "@/components/ProductGrid/ProductGrid.jsx";
import ProductPrice from "@/components/ProductPrice/ProductPrice.jsx";
import QuantityStepper from "@/components/QuantityStepper/QuantityStepper.jsx";
import SizeChart from "@/components/SizeChart/SizeChart.jsx";
import SizePicker from "@/components/SizePicker/SizePicker.jsx";
import NotFound from "@/pages/NotFound/NotFound.jsx";
import "./ProductPage.css";

const ADDED_MESSAGE_MS = 2500;

function RelatedProducts({ product }) {
  const { t } = useLanguage();
  const related = useAsync(() => getRelatedProducts(product), [product.id]);

  if (!related.loading && !related.data?.length) return null;

  return (
    <section className="product-related" aria-labelledby="related-title">
      <h2 id="related-title" className="product-section-title">{t("product.related")}</h2>
      <AsyncContent state={related}>{(products) => <ProductGrid products={products} />}</AsyncContent>
    </section>
  );
}

function ProductDetails({ product }) {
  const { t, tn, localize } = useLanguage();
  const { addToCart } = useCart();
  const category = useAsync(() => getCategory(product.category), [product.category]);
  const sizes = useAsync(getSizes);
  const imageRef = useRef(null);

  const [color, setColor] = useState(product.colors[0]?.key);
  const [size, setSize] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const [added, setAdded] = useState(false);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);

  // "دودو بيكبر معاك": start with the size a child of this parent wears now (once, never over a choice)
  const bySize = useChildSizeMap();
  const childSize = childSizeFor(product, bySize);
  const [childSizeUsed, setChildSizeUsed] = useState(false);
  if (childSize && !childSizeUsed && !size) {
    setChildSizeUsed(true);
    setSize(childSize);
  }

  const name = localize(product.name);
  const description = localize(product.description);
  const soldOut = isSoldOut(product);
  const maxQuantity = size ? product.stock[size] : 1;
  // product description meta (search results show ~160 characters) + canonical /product/<slug> via usePageTitle
  const metaDescription = description.length > 160 ? `${description.slice(0, 157).trim()}…` : description;
  usePageTitle("pages.product", { title: name, description: metaDescription });

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), ADDED_MESSAGE_MS);
    return () => clearTimeout(timer);
  }, [added]);

  const chooseSize = (key) => {
    setSize(key);
    setSizeError(false);
    setQuantity((current) => Math.min(current, product.stock[key]));
  };

  const handleAdd = () => {
    if (!size) {
      setSizeError(true);
      return;
    }
    addToCart(product, imageRef.current, { size, quantity, color });
    setAdded(true);
  };

  const categoryName = category.data ? localize(category.data.name) : "";
  // null while the shop's WhatsApp number isn't set (config/shop.js): the link is simply not shown
  const askLink = whatsappLink(t("product.whatsappQuestion", { name, url: absoluteUrl(`/product/${product.slug}`) }));

  return (
    <>
      <Breadcrumbs
        items={[
          { label: t("nav.home"), to: "/" },
          { label: categoryName, to: `/shop/${product.category}` },
          { label: name },
        ]}
      />

      <div className="product-layout">
        <ProductGallery ref={imageRef} images={product.images} name={name} category={product.category} />

        <div className="product-info">
          <div className="product-heading">
            <h1 className="product-name">{name}</h1>
            <FavoriteButton productId={product.id} productName={name} />
          </div>
          <ProductPrice price={product.price} compareAtPrice={product.compareAtPrice} large />

          {product.colors.length > 0 && <ColorPicker colors={product.colors} value={color} onChange={setColor} />}

          {sizes.data && (
            <SizePicker
              product={product}
              sizes={sizes.data}
              value={size}
              onChange={chooseSize}
              invalid={sizeError}
              describedBy={sizeError ? "size-error" : undefined}
            />
          )}
          {sizeError && (
            <p id="size-error" className="product-error" role="alert">{t("product.chooseSizeFirst")}</p>
          )}

          <div className="product-help-links">
            <button type="button" className="product-size-help" onClick={() => setSizeChartOpen(true)}>
              {t("product.sizeHelp")}
            </button>
            <Link to="/grow-with-dudu" className="product-size-help">{t("product.growHelp")}</Link>
          </div>

          <div className="product-buy">
            <QuantityStepper value={quantity} onChange={setQuantity} max={maxQuantity} />
            <button type="button" className="button button-primary product-add" onClick={handleAdd} disabled={soldOut}>
              {soldOut ? t("product.soldOut") : t("product.addToBasket")}
            </button>
          </div>
          <p className="product-added" role="status">
            {added && t("product.added")}
          </p>

          <div className="product-extras">
            {product.dressAnchor && (
              <Link to={`/dress-dudu?wear=${encodeURIComponent(product.id)}`} className="button button-secondary">
                {t("product.dressDudu")}
              </Link>
            )}
            <Link
              to={`/gift-list/new?product=${encodeURIComponent(product.id)}${size ? `&size=${encodeURIComponent(size)}` : ""}`}
              className="button button-secondary"
            >
              {t("product.addToGiftList")}
            </Link>
          </div>

          {askLink && (
            <a href={askLink} className="product-ask-whatsapp" target="_blank" rel="noopener noreferrer">
              <span aria-hidden="true">💬</span> {t("product.askWhatsapp")}
            </a>
          )}

          <ul className="product-notes">
            <li>
              <span aria-hidden="true">🚚</span> {t("product.deliveryNote")} <Link to="/shipping">{t("product.more")}</Link>
            </li>
            <li>
              <span aria-hidden="true">🔄</span> {t("product.returnsNote", { days: tn("plural.days", policies.exchangeDays) })} <Link to="/returns">{t("product.more")}</Link>
            </li>
          </ul>

          <section className="product-description" aria-labelledby="description-title">
            <h2 id="description-title" className="product-section-title">{t("product.description")}</h2>
            <p>{description}</p>
          </section>
        </div>
      </div>

      <RelatedProducts product={product} />

      <Modal open={sizeChartOpen} onClose={() => setSizeChartOpen(false)} title={t("sizeChart.title")} wide>
        <SizeChart highlight={product.sizes} />
      </Modal>
    </>
  );
}

export default function ProductPage() {
  const { slug } = useParams();
  const product = useAsync(() => getProductBySlug(slug), [slug]);

  if (!product.loading && !product.error && !product.data) return <NotFound />;
  // moving to another product: don't show the old one while the new one loads
  const state = product.error || product.data?.slug === slug ? product : { ...product, data: undefined, loading: true };

  return (
    <main className="inner-page">
      <div className="page-container product-page">
        <AsyncContent state={state}>
          {/* key: a fresh form when moving to a related product */}
          {(data) => <ProductDetails key={data.id} product={data} />}
        </AsyncContent>
      </div>
    </main>
  );
}
