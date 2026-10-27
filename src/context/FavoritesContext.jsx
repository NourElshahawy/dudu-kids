import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getFavoriteIds, saveFavoriteIds } from "@/services/favorites.js";

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const [ids, setIds] = useState([]);

  useEffect(() => {
    getFavoriteIds().then(setIds);
  }, []);

  const toggleFavorite = useCallback((productId) => {
    setIds((current) => {
      const next = current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId];
      saveFavoriteIds(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ ids, count: ids.length, isFavorite: (id) => ids.includes(id), toggleFavorite }),
    [ids, toggleFavorite]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export const useFavorites = () => useContext(FavoritesContext);
