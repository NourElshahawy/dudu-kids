import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import BalloonMenu from "./BalloonMenu.jsx";
import "./Header.css";

// No classic header bar: the logo sits top-left, a balloon opens the menu top-right
export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { pathname } = location;
  const { t } = useLanguage();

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

      <button
        type="button"
        className="menu-balloon"
        onClick={() => setMenuOpen(true)}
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

      <BalloonMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
