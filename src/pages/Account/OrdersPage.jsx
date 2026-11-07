import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { getOrdersForUser } from "@/services/orders.js";
import { getGovernorates } from "@/services/shipping.js";
import { getSizes } from "@/services/catalog.js";
import useAsync from "@/hooks/useAsync.js";
import usePageTitle from "@/hooks/usePageTitle.js";
import { smallImage } from "@/utils/image.js";
import { addressLine } from "@/components/AddressFields/addressForm.js";
import AccountLayout from "@/components/AccountLayout/AccountLayout.jsx";
import AsyncContent from "@/components/AsyncContent/AsyncContent.jsx";
import DuduMessage from "@/components/DuduMessage/DuduMessage.jsx";
import OrderTotals from "@/components/OrderTotals/OrderTotals.jsx";
import "./OrdersPage.css";

/** One order: summary always visible, details open with a tap (<details>) */
function OrderCard({ order, governorateName, sizeLabel }) {
  const { t, tn, localize, formatNumber, formatDate, formatPrice } = useLanguage();
  const pieces = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <li className="order-card">
      <details>
        <summary className="order-card-summary">
          <span className="order-card-heading">
            <span className="order-card-number" dir="ltr">{order.number}</span>
            <span className={`order-card-status order-card-status-${order.status}`}>{t(`orders.status.${order.status}`)}</span>
          </span>
          <span className="order-card-meta">
            <bdi>{formatDate(order.createdAt)}</bdi> · <bdi>{tn("plural.pieces", pieces)}</bdi>
            {order.total != null && <> · <strong><bdi>{formatPrice(order.total)}</bdi></strong></>}
          </span>
          <span className="order-card-thumbs" aria-hidden="true">
            {order.items.slice(0, 4).map((item, index) => (
              <img key={`${item.productId}-${item.size}-${index}`} src={smallImage(item.image)} alt="" loading="lazy" />
            ))}
          </span>
          <span className="order-card-toggle">{t("orders.details")}</span>
        </summary>

        <div className="order-card-details">
          <ul className="order-card-items">
            {order.items.map((item, index) => (
              <li key={`${item.productId}-${item.size}-${index}`}>
                <Link to={`/product/${item.slug}`}>{localize(item.name)}</Link>
                <span className="order-card-item-meta">
                  <bdi>{sizeLabel(item.size)}</bdi> × <bdi>{formatNumber(item.quantity)}</bdi>
                  {item.price != null && <> · <bdi>{formatPrice(item.price * item.quantity)}</bdi></>}
                </span>
              </li>
            ))}
          </ul>
          <OrderTotals
            subtotal={order.subtotal}
            shippingFee={order.shippingFee}
            shippingHint={order.address ? undefined : t("giftList.checkout.shippingLater")}
          />
          <p className="order-card-address">
            🚚 {order.address ? addressLine(order.address, governorateName(order.address.governorate), t) : t("giftList.checkout.toParent")}
          </p>
          <p className="order-card-address">💳 {t(`checkout.payment.${order.payment}.name`)}</p>
        </div>
      </details>
    </li>
  );
}

export default function OrdersPage() {
  const { user } = useAuth();
  const { t, localize } = useLanguage();
  const orders = useAsync(() => getOrdersForUser(user), [user.id]);
  const governorates = useAsync(getGovernorates);
  const sizes = useAsync(getSizes);
  const governorateName = (key) => localize(governorates.data?.find((entry) => entry.key === key)?.name);
  const sizeLabel = (key) => localize(sizes.data?.find((size) => size.key === key)?.label) || key;
  usePageTitle("pages.orders");

  return (
    <AccountLayout title={t("pages.orders.title")}>
      <AsyncContent
        state={orders}
        isEmpty={(list) => !list.length}
        empty={
          <DuduMessage title={t("orders.emptyTitle")} text={t("orders.emptyText")} balloon="peach">
            <Link to="/shop" className="button button-primary">{t("nav.shopAll")}</Link>
          </DuduMessage>
        }
      >
        {(list) => (
          <ul className="orders-list">
            {list.map((order) => (
              <OrderCard key={order.id} order={order} governorateName={governorateName} sizeLabel={sizeLabel} />
            ))}
          </ul>
        )}
      </AsyncContent>
    </AccountLayout>
  );
}
