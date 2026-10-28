import { lazy, Suspense, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext.jsx";
import { useFavorites } from "@/context/FavoritesContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { whenIdle } from "@/utils/whenIdle.js";
import "./Header.css";

// the open menu uses Framer Motion: it loads after the page (when idle, or on the first tap)
const loadBalloonMenu = () => import("./BalloonMenu.jsx");
const BalloonMenu = lazy(loadBalloonMenu);

// Account + favourites: two round buttons right next to the logo (also in the menu)
function HeaderShortcuts() {
  const { user } = useAuth();
  const { count } = useFavorites();
  const { t, formatNumber } = useLanguage();
  const initial = user?.name?.trim().charAt(0);

  return (
    <div className="header-shortcuts">
      <Link
        to={user ? "/account" : "/account/login"}
        className="header-shortcut"
        aria-label={user ? t("nav.hello", { name: user.name.split(" ")[0] }) : t("nav.login")}
      >
        {initial ? (
          <span className="header-shortcut-initial" aria-hidden="true">{initial.toUpperCase()}</span>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" strokeWidth="2.2" />
            <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        )}
      </Link>

      <Link to="/favorites" className="header-shortcut header-shortcut-heart" aria-label={t("nav.favoritesCount", { count: formatNumber(count) })}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 3.9 4.5 7.2 4.5c2 0 3.6 1.1 4.8 2.8 1.2-1.7 2.8-2.8 4.8-2.8 3.3 0 5.6 3.1 4.4 6.6-1.7 4.8-9.2 9.4-9.2 9.4z"
            fill="currentColor"
          />
        </svg>
        {count > 0 && <span className="header-shortcut-count" aria-hidden="true">{formatNumber(count)}</span>}
      </Link>
    </div>
  );
}

// No classic header bar: the logo sits top-left, a balloon opens the menu top-right
export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuUsed, setMenuUsed] = useState(false); // mounted from the first open on (keeps its closing animation)
  const location = useLocation();
  const { pathname } = location;
  const { t } = useLanguage();

  useEffect(() => whenIdle(loadBalloonMenu), []);

  // any navigation (links, back/forward) closes the menu
  const [lastLocationKey, setLastLocationKey] = useState(location.key);
  if (location.key !== lastLocationKey) {
    setLastLocationKey(location.key);
    setMenuOpen(false);
  }

  // already home → the logo takes you back to the start of the story
  const handleLogoClick = () => {
    if (pathname !== "/") return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <>
      <Link to="/" className="site-logo" aria-label={t("nav.logoLabel")} onClick={handleLogoClick}>
        <img src="/brand/logo-256.webp" alt="dudu kids" width="256" height="248" />
      </Link>

      <HeaderShortcuts />

      <button
        type="button"
        className="menu-balloon"
        onClick={() => {
          setMenuUsed(true);
          setMenuOpen(true);
        }}
        aria-label={t("nav.openMenu")}
        aria-expanded={menuOpen}
      >
        <span className="menu-balloon-body">
          <img src="/mascot/balloon-lavender.webp" alt="" />
          <span className="menu-balloon-lines" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </span>
        <svg className="menu-balloon-string" viewBox="0 0 20 40" aria-hidden="true">
          <path d="M10 0 C4 10 16 18 10 28 C6 34 12 38 10 40" />
        </svg>
      </button>

      {menuUsed && (
        <Suspense fallback={null}>
          <BalloonMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
