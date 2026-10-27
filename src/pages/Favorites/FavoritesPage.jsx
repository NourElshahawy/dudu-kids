import { Link } from "react-router-dom";
import { useFavorites } from "@/context/FavoritesContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { getProductsByIds } from "@/services/products.js";
import useAsync from "@/hooks/useAsync.js";
import usePageTitle from "@/hooks/usePageTitle.js";
import AsyncContent from "@/components/AsyncContent/AsyncContent.jsx";
import DuduMessage from "@/components/DuduMessage/DuduMessage.jsx";
import ProductGrid from "@/components/ProductGrid/ProductGrid.jsx";
import "./FavoritesPage.css";

export default function FavoritesPage() {
  const { ids } = useFavorites();
  const { t, formatNumber } = useLanguage();
  // newest favourite first
  const products = useAsync(() => getProductsByIds([...ids].reverse()), [ids.join(",")]);
  usePageTitle("pages.favorites");

  return (
    <main className="inner-page">
      <div className="page-container favorites-page">
        <h1 className="favorites-title">
          <span className="favorites-heart" aria-hidden="true">♥</span> {t("pages.favorites.title")}
        </h1>

        <AsyncContent
          state={products}
          isEmpty={(list) => !list.length}
          empty={
            <DuduMessage title={t("favorites.emptyTitle")} text={t("favorites.emptyText")} balloon="peach">
              <Link to="/shop" className="button button-primary">{t("nav.shopAll")}</Link>
            </DuduMessage>
          }
        >
          {(list) => (
            <>
              <p className="favorites-count">{t("shop.count", { count: formatNumber(list.length) })}</p>
              <ProductGrid products={list} />
            </>
          )}
        </AsyncContent>
      </div>
    </main>
  );
}
