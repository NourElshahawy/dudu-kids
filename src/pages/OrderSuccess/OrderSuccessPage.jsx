import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { getOrder } from "@/services/orders.js";
import { reserveItem } from "@/services/giftLists.js";
import { getGovernorates } from "@/services/shipping.js";
import { getSizes } from "@/services/catalog.js";
import useAsync from "@/hooks/useAsync.js";
import usePageTitle from "@/hooks/usePageTitle.js";
import { smallImage } from "@/utils/image.js";
import AsyncContent from "@/components/AsyncContent/AsyncContent.jsx";
import Confetti from "@/components/Confetti/Confetti.jsx";
import DuduFigure from "@/components/DuduFigure/DuduFigure.jsx";
import DuduMessage from "@/components/DuduMessage/DuduMessage.jsx";
import OrderTotals from "@/components/OrderTotals/OrderTotals.jsx";
import "./OrderSuccessPage.css";

/** Gifts from a "لستة السبوع" are marked as taken in their list (safe to run again on reload). */
function useReserveGifts(order) {
  const [reserved, setReserved] = useState(false);
  useEffect(() => {
    const gifts = order.items.filter((item) => item.gift);
    if (!gifts.length) return;
    let active = true;
    Promise.all(
      gifts.map((item) =>
        reserveItem(item.gift.listId, item.gift.itemId, {
          giverName: order.customer.giverName ?? order.customer.name,
          orderId: order.id,
          quantity: item.quantity,
        })
      )
    ).then(() => active && setReserved(true));
    return () => {
      active = false;
    };
  }, [order]);
  return reserved;
}

function OrderDetails({ order }) {
  const { t, localize, formatNumber, formatPrice } = useLanguage();
  const giftsReserved = useReserveGifts(order);
  const giftListId = order.items.find((item) => item.gift)?.gift.listId;
  const governorates = useAsync(getGovernorates);
  const sizes = useAsync(getSizes);
  const governorate = governorates.data?.find((entry) => entry.key === order.address?.governorate);
  const sizeLabel = (key) => localize(sizes.data?.find((size) => size.key === key)?.label) || key;
  const address = order.address
    ? [order.address.street, order.address.building, order.address.city, governorate && localize(governorate.name)].filter(Boolean).join("، ")
    : t("giftList.checkout.toParent"); // to the list's saved address (never shown to the giver)

  return (
    <>
      <section className="order-success-hero">
        <Confetti />
        <DuduFigure balloon={null} className="order-success-dudu" />
        <p className="order-success-eyebrow">{t("orderSuccess.eyebrow")}</p>
        <h1 className="order-success-title">{t("orderSuccess.title", { name: order.customer.name.split(" ")[0] })}</h1>
        <p className="order-success-number">
          {t("orderSuccess.number")} <strong dir="ltr">{order.number}</strong>
        </p>
        <p className="order-success-text">{t("orderSuccess.text", { phone: order.customer.phone })}</p>
      </section>

      {giftsReserved && (
        <p className="order-success-gift" role="status">
          <span>{t("giftList.reservedMessage")}</span>
          <Link to={`/gift-list/${giftListId}`} className="order-success-gift-link">{t("giftList.backToList")}</Link>
        </p>
      )}

      <div className="order-success-layout">
        <section className="order-success-card" aria-labelledby="order-items-title">
          <h2 id="order-items-title" className="order-success-card-title">{t("orderSuccess.items")}</h2>
          <ul className="order-success-items">
            {order.items.map((item) => (
              <li key={`${item.productId}-${item.size}-${item.gift?.itemId ?? ""}`} className="order-success-item">
                <img src={smallImage(item.image)} alt="" loading="lazy" />
                <span className="order-success-item-text">
                  <span className="order-success-item-name">{localize(item.name)}</span>
                  <span className="order-success-item-meta">
                    {t("product.size")}: {sizeLabel(item.size)} · {t("product.quantity")}: {formatNumber(item.quantity)}
                  </span>
                </span>
                {item.price != null && <span className="order-success-item-price">{formatPrice(item.price * item.quantity)}</span>}
              </li>
            ))}
          </ul>
          <OrderTotals
            subtotal={order.subtotal}
            shippingFee={order.shippingFee}
            shippingHint={order.address ? undefined : t("giftList.checkout.shippingLater")}
          />
        </section>

        <section className="order-success-card" aria-labelledby="order-delivery-title">
          <h2 id="order-delivery-title" className="order-success-card-title">{t("orderSuccess.delivery")}</h2>
          <dl className="order-success-facts">
            <dt>{t("orderSuccess.address")}</dt>
            <dd>{address}</dd>
            <dt>{t("orderSuccess.payment")}</dt>
            <dd>{t(`checkout.payment.${order.payment}.name`)}</dd>
            <dt>{t("checkout.phone")}</dt>
            <dd><span dir="ltr">{order.customer.phone}</span></dd>
          </dl>
        </section>
      </div>

      <aside className="order-success-again">
        <img src="/mascot/balloon-mint.webp" alt="" className="order-success-again-balloon" />
        <span className="order-success-again-text">
          <span className="order-success-again-title">{t("orderSuccess.againTitle")}</span>
          <Link to="/dudu-again" className="order-success-again-link">
            {t("orderSuccess.againLink")}
            <span className="order-success-again-soon">{t("common.soon")}</span>
          </Link>
        </span>
      </aside>

      <div className="order-success-actions">
        <Link to="/shop" className="button button-primary">{t("cart.keepShopping")}</Link>
        <Link to="/" className="button button-secondary">{t("common.backHome")}</Link>
      </div>
    </>
  );
}

export default function OrderSuccessPage() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("order");
  const { t } = useLanguage();
  const order = useAsync(() => (orderId ? getOrder(orderId) : Promise.resolve(null)), [orderId]);
  usePageTitle("pages.orderSuccess");

  return (
    <main className="inner-page">
      <div className="page-container order-success-page">
        <AsyncContent
          state={order}
          isEmpty={(data) => !data}
          empty={
            <DuduMessage title={t("orderSuccess.notFoundTitle")} text={t("orderSuccess.notFoundText")} balloon="peach" headingLevel={1}>
              <Link to="/" className="button button-primary">{t("common.backHome")}</Link>
            </DuduMessage>
          }
        >
          {(data) => <OrderDetails order={data} />}
        </AsyncContent>
      </div>
    </main>
  );
}
