import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { getOrdersForUser } from "@/services/orders.js";
import { getAddresses } from "@/services/addresses.js";
import useAsync from "@/hooks/useAsync.js";
import usePageTitle from "@/hooks/usePageTitle.js";
import AccountLayout from "@/components/AccountLayout/AccountLayout.jsx";
import MyGiftLists from "@/components/MyGiftLists/MyGiftLists.jsx";
import MyChildren from "@/components/MyChildren/MyChildren.jsx";
import MyDuduAgainRequests from "@/components/MyDuduAgainRequests/MyDuduAgainRequests.jsx";
import "./AccountPage.css";

export default function AccountPage() {
  const { user } = useAuth();
  const { t, formatNumber } = useLanguage();
  const orders = useAsync(() => getOrdersForUser(user), [user.id]);
  const addresses = useAsync(() => getAddresses(user.id), [user.id]);
  usePageTitle("pages.account");

  const count = (state) => (state.data ? formatNumber(state.data.length) : "…");

  return (
    <AccountLayout title={t("account.hello", { name: user.name.split(" ")[0] })}>
      <div className="account-overview">
        <section className="account-card" aria-labelledby="profile-title">
          <h2 id="profile-title" className="account-card-title">{t("account.profile")}</h2>
          <dl className="account-profile">
            <dt>{t("checkout.name")}</dt>
            <dd>{user.name}</dd>
            <dt>{t("checkout.email")}</dt>
            <dd><span dir="ltr">{user.email}</span></dd>
            <dt>{t("checkout.phone")}</dt>
            <dd><span dir="ltr">{user.phone}</span></dd>
          </dl>
        </section>

        <div className="account-shortcuts">
          <Link to="/account/orders" className="account-shortcut">
            <span className="account-shortcut-icon" aria-hidden="true">📦</span>
            <span className="account-shortcut-text">
              <span className="account-shortcut-title">{t("account.tabs.orders")}</span>
              <span className="account-shortcut-count">{t("account.ordersCount", { count: count(orders) })}</span>
            </span>
          </Link>
          <Link to="/account/addresses" className="account-shortcut">
            <span className="account-shortcut-icon" aria-hidden="true">🏠</span>
            <span className="account-shortcut-text">
              <span className="account-shortcut-title">{t("account.tabs.addresses")}</span>
              <span className="account-shortcut-count">{t("account.addressesCount", { count: count(addresses) })}</span>
            </span>
          </Link>
          <Link to="/favorites" className="account-shortcut">
            <span className="account-shortcut-icon account-shortcut-heart" aria-hidden="true">♥</span>
            <span className="account-shortcut-text">
              <span className="account-shortcut-title">{t("nav.favorites")}</span>
            </span>
          </Link>
        </div>
      </div>

      <MyChildren />
      <MyGiftLists />
      <MyDuduAgainRequests user={user} />

      <p className="account-mock-note">{t("auth.mockNote")}</p>
    </AccountLayout>
  );
}
