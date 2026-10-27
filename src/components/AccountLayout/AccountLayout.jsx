import { NavLink } from "react-router-dom";
import { useAuth } from "@/context/AuthContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import "./AccountLayout.css";

const TABS = [
  { to: "/account", labelKey: "account.tabs.overview", end: true },
  { to: "/account/orders", labelKey: "account.tabs.orders" },
  { to: "/account/addresses", labelKey: "account.tabs.addresses" },
];

/** Title + tabs + log out, shared by the account pages */
export default function AccountLayout({ title, children }) {
  const { logout } = useAuth();
  const { t } = useLanguage();

  return (
    <main className="inner-page">
      <div className="page-container account-layout">
        <h1 className="account-title">{title}</h1>

        <nav className="account-tabs" aria-label={t("pages.account.title")}>
          {TABS.map((tab) => (
            <NavLink key={tab.to} to={tab.to} end={tab.end} className="account-tab">
              {t(tab.labelKey)}
            </NavLink>
          ))}
          <button type="button" className="account-tab account-logout" onClick={logout}>
            {t("account.logout")}
          </button>
        </nav>

        {children}
      </div>
    </main>
  );
}
