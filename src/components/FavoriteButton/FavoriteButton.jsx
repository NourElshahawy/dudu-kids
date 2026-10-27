import { motion } from "framer-motion";
import { useFavorites } from "@/context/FavoritesContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import "./FavoriteButton.css";

export default function FavoriteButton({ productId, productName, className = "" }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { t } = useLanguage();
  const active = isFavorite(productId);

  return (
    <motion.button
      type="button"
      className={`favorite-button ${active ? "favorite-button-active" : ""} ${className}`}
      aria-pressed={active}
      aria-label={t(active ? "favorites.remove" : "favorites.add", { name: productName })}
      onClick={() => toggleFavorite(productId)}
      whileTap={{ scale: 0.8 }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 21s-7.5-4.6-9.6-9.3C1 8.4 3 4.5 6.7 4.5c2.2 0 3.6 1.2 5.3 3.1 1.7-1.9 3.1-3.1 5.3-3.1C21 4.5 23 8.4 21.6 11.7 19.5 16.4 12 21 12 21z" />
      </svg>
    </motion.button>
  );
}
