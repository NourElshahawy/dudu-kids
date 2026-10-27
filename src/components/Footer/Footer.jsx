import { Link, useLocation } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { getCategories } from "@/services/catalog.js";
import { shopInfo, whatsappLink } from "@/config/shop.js";
import useAsync from "@/hooks/useAsync.js";
import { isBasketHidden } from "@/utils/basket.js";
import "./Footer.css";

// the features that make dudu kids different (soon = still being built in phase 6)
const SERVICE_LINKS = [
  { labelKey: "nav.dressDudu", to: "/dress-dudu" },
  { labelKey: "nav.giftList", to: "/gift-list/new" },
  { labelKey: "nav.growWithDudu", to: "/grow-with-dudu" },
  { labelKey: "nav.duduAgain", to: "/dudu-again" },
];

// who built the site: the credit line opens their WhatsApp with a ready message
const DEVELOPER_WHATSAPP = "https://wa.me/201065801252";

const HELP_LINKS = [
  { labelKey: "footer.sizes", to: "/sizes" },
  { labelKey: "footer.shipping", to: "/shipping" },
  { labelKey: "footer.returns", to: "/returns" },
  { labelKey: "footer.faq", to: "/faq" },
  { labelKey: "footer.contact", to: "/contact" },
  { labelKey: "footer.about", to: "/about" },
  { labelKey: "footer.privacy", to: "/privacy" },
  { labelKey: "footer.terms", to: "/terms" },
];

const SOCIAL_LINKS = [
  { label: "Instagram", url: shopInfo.instagram },
  { label: "Facebook", url: shopInfo.facebook },
  { label: "WhatsApp", url: whatsappLink() },
];

function FooterColumn({ title, links }) {
  const { t } = useLanguage();

  return (
    <nav className="footer-column" aria-label={title}>
      <h2 className="footer-column-title">{title}</h2>
      <ul className="footer-links">
        {links.map((link) => (
          <li key={link.to}>
            <Link to={link.to} className="footer-link">
              {link.label}
              {link.soon && <span className="footer-soon">{t("common.soon")}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  const { t, localize } = useLanguage();
  const { data: categories = [] } = useAsync(getCategories);
  const { pathname } = useLocation();
  const year = new Date().getFullYear();

  const shopLinks = [
    ...categories
      .filter((category) => category.type === "category")
      .map((category) => ({ label: localize(category.name), to: `/shop/${category.key}` })),
    { label: t("footer.jackets"), to: "/shop?tag=jackets" },
  ];
  const translate = (links) => links.map((link) => ({ ...link, label: t(link.labelKey) }));

  return (
    <footer className={`site-footer ${isBasketHidden(pathname) ? "" : "site-footer-basket-room"}`}>
      <div className="page-container footer-content">
        <div className="footer-brand">
          <Link to="/" className="footer-logo" aria-label={t("nav.logoLabel")}>
            <img src="/brand/logo-256.webp" alt="dudu kids" width="256" height="248" loading="lazy" />
          </Link>
          <p className="footer-tagline">{t("footer.tagline")}</p>
          <div className="footer-social">
            {SOCIAL_LINKS.map((social) =>
              social.url ? (
                <a key={social.label} href={social.url} className="footer-social-link" lang="en" target="_blank" rel="noopener noreferrer">
                  {social.label}
                </a>
              ) : (
                // TODO: no account link yet → contact page
                <Link key={social.label} to="/contact" className="footer-social-link" lang="en">
                  {social.label}
                </Link>
              )
            )}
          </div>
        </div>

        <FooterColumn title={t("footer.shop")} links={shopLinks} />
        <FooterColumn title={t("footer.fromDudu")} links={translate(SERVICE_LINKS)} />
        <FooterColumn title={t("footer.help")} links={translate(HELP_LINKS)} />
      </div>

      <div className="page-container footer-bottom">
        <p>
          © {year} <span lang="en">dudu kids</span>. {t("footer.rights")}
        </p>
        <p>
          <a
            href={`${DEVELOPER_WHATSAPP}?text=${encodeURIComponent(t("footer.creditMessage"))}`}
            className="footer-credit"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("footer.creditLead")} <span className="footer-credit-name">{t("footer.creditName")}</span>{" "}
            <span className="footer-credit-icon" aria-hidden="true">💬</span>
          </a>
        </p>
      </div>
    </footer>
  );
}
