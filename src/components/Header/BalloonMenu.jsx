import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useIsPresent } from "framer-motion";
import { useAuth } from "@/context/AuthContext.jsx";
import { useCart } from "@/context/CartContext.jsx";
import { useFavorites } from "@/context/FavoritesContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { getCategories } from "@/services/catalog.js";
import useAsync from "@/hooks/useAsync.js";
import useDialog from "@/hooks/useDialog.js";
import ReducedMotion from "@/components/ReducedMotion/ReducedMotion.jsx";

const EXTRA_LINKS = [
  { labelKey: "nav.giftList", to: "/gift-list/new" },
  { labelKey: "nav.dressDudu", to: "/dress-dudu" },
  { labelKey: "nav.growWithDudu", to: "/grow-with-dudu" },
  { labelKey: "nav.duduAgain", to: "/dudu-again" },
];

function LanguageToggle() {
  const { lang, setLanguage, t } = useLanguage();

  return (
    <div className="language-toggle" role="group" aria-label={t("nav.language")}>
      <button type="button" lang="ar" aria-pressed={lang === "ar"} onClick={() => setLanguage("ar")}>
        ع
      </button>
      <button type="button" lang="en" aria-pressed={lang === "en"} onClick={() => setLanguage("en")}>
        EN
      </button>
    </div>
  );
}

// quick exits so the menu is gone ~0.3s after closing
const EXIT_FAST = { duration: 0.25, ease: "easeIn" };

// While closing, the fading overlay must not catch clicks (the menu balloon sits under it)
function MenuOverlay({ label, children }) {
  const isPresent = useIsPresent();

  return (
    <motion.div
      className="balloon-menu"
      role="dialog"
      aria-modal="true"
      aria-label={label}
      style={{ pointerEvents: isPresent ? "auto" : "none" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  );
}

export default function BalloonMenu({ open, onClose }) {
  const { user } = useAuth();
  const { count: cartCount } = useCart();
  const { count: favoritesCount } = useFavorites();
  const { lang, t, localize, formatNumber } = useLanguage();
  const otherLang = lang === "ar" ? "en" : "ar";
  const { data: categories = [] } = useAsync(getCategories);
  const navigate = useNavigate();
  const closeRef = useDialog(open, onClose);
  const [query, setQuery] = useState("");

  const handleSearch = (event) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    onClose();
  };

  return (
    <ReducedMotion>
      <AnimatePresence>
        {open && (
          <MenuOverlay key="balloon-menu" label={t("nav.menu")}>
            <button ref={closeRef} type="button" className="balloon-menu-close" onClick={onClose} aria-label={t("nav.closeMenu")}>
              ✕
            </button>

            <div className="balloon-menu-content">
              <nav className="menu-balloons" aria-label={t("nav.categories")}>
                {categories.map((category, index) => (
                  // The motion element is a plain span inside the Link: wrapping Link itself with
                  // motion.create() re-mounts it during the exit, so the menu never unmounted.
                  <Link key={category.key} to={`/shop/${category.key}`} className="menu-category" onClick={onClose}>
                    <motion.span
                      className="menu-category-motion"
                      initial={{ y: "60vh", opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: "-40vh", opacity: 0, transition: EXIT_FAST }}
                      transition={{ type: "spring", stiffness: 70, damping: 13, delay: 0.08 + index * 0.09 }}
                    >
                      <span className="menu-category-balloon" style={{ animationDelay: `${index * -0.7}s` }}>
                        <img src={`/mascot/balloon-${category.color}.webp`} alt="" />
                        <span className="menu-category-label">
                          <span className="menu-category-name">{localize(category.name)}</span>
                          <span className="menu-category-subtitle" lang={otherLang}>{category.name[otherLang]}</span>
                        </span>
                      </span>
                      <svg className="menu-category-string" viewBox="0 0 20 80" aria-hidden="true">
                        <path d="M10 0 C2 18 18 34 10 52 C4 64 14 74 10 80" />
                      </svg>
                    </motion.span>
                  </Link>
                ))}
              </nav>

              <motion.div
                className="menu-tools"
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 30, opacity: 0, transition: EXIT_FAST }}
                transition={{ delay: 0.35, duration: 0.4 }}
              >
                <LanguageToggle />

                <form className="menu-search" role="search" onSubmit={handleSearch}>
                  <input
                    type="search"
                    className="menu-search-input"
                    placeholder={t("nav.searchPlaceholder")}
                    aria-label={t("nav.search")}
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                  />
                  <button type="submit" className="menu-search-button">{t("nav.searchButton")}</button>
                </form>

                <div className="menu-quick-links">
                  <Link to="/shop" className="menu-pill" onClick={onClose}>{t("nav.shopAll")}</Link>
                  <Link to="/account" className="menu-pill" onClick={onClose}>
                    {user ? t("nav.hello", { name: user.name.split(" ")[0] }) : t("nav.account")}
                  </Link>
                  <Link to="/cart" className="menu-pill" onClick={onClose}>
                    {t("nav.cart")} <span className="menu-pill-count">{formatNumber(cartCount)}</span>
                  </Link>
                  <Link to="/favorites" className="menu-pill" onClick={onClose}>
                    <span className="menu-pill-heart" aria-hidden="true">♥</span>
                    {t("nav.favorites")} <span className="menu-pill-count">{formatNumber(favoritesCount)}</span>
                  </Link>
                  {EXTRA_LINKS.map((link) => (
                    <Link key={link.to} to={link.to} className="menu-pill menu-pill-soft" onClick={onClose}>
                      {t(link.labelKey)}
                      {link.soon && <span className="menu-soon">{t("common.soon")}</span>}
                    </Link>
                  ))}
                </div>
              </motion.div>
            </div>
          </MenuOverlay>
        )}
      </AnimatePresence>
    </ReducedMotion>
  );
}
