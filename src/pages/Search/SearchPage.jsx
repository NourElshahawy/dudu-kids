import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { searchProducts } from "@/services/products.js";
import useAsync from "@/hooks/useAsync.js";
import usePageTitle from "@/hooks/usePageTitle.js";
import AsyncContent from "@/components/AsyncContent/AsyncContent.jsx";
import DuduMessage from "@/components/DuduMessage/DuduMessage.jsx";
import ProductGrid from "@/components/ProductGrid/ProductGrid.jsx";
import "./SearchPage.css";

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";
  const { t, formatNumber } = useLanguage();
  const [draft, setDraft] = useState(query);
  const results = useAsync(() => searchProducts(query), [query]);

  // the menu can start a new search while this page is open
  const [lastQuery, setLastQuery] = useState(query);
  if (query !== lastQuery) {
    setLastQuery(query);
    setDraft(query);
  }

  usePageTitle("pages.search", query ? { title: t("search.titleFor", { query }) } : {});

  const handleSubmit = (event) => {
    event.preventDefault();
    const next = draft.trim();
    if (next) setSearchParams({ q: next });
  };

  return (
    <main className="inner-page">
      <div className="page-container search-page">
        <h1 className="search-title">{query ? t("search.titleFor", { query }) : t("pages.search.title")}</h1>

        <form className="search-form" role="search" onSubmit={handleSubmit}>
          <input
            type="search"
            className="search-input"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={t("nav.searchPlaceholder")}
            aria-label={t("nav.search")}
          />
          <button type="submit" className="button button-primary">{t("nav.searchButton")}</button>
        </form>

        {!query ? (
          <DuduMessage text={t("search.prompt")} balloon="blue" compact />
        ) : (
          <AsyncContent
            state={results}
            isEmpty={(products) => !products.length}
            empty={
              <DuduMessage title={t("search.emptyTitle")} text={t("search.emptyText")} balloon="peach">
                <Link to="/shop" className="button button-primary">{t("nav.shopAll")}</Link>
              </DuduMessage>
            }
          >
            {(products) => (
              <>
                <p className="search-count" role="status">{t("shop.count", { count: formatNumber(products.length) })}</p>
                <ProductGrid products={products} />
              </>
            )}
          </AsyncContent>
        )}
      </div>
    </main>
  );
}
