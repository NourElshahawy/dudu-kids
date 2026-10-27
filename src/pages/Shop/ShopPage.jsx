import { useCallback, useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { getProducts } from "@/services/products.js";
import { getCategory, getSizes } from "@/services/catalog.js";
import useAsync from "@/hooks/useAsync.js";
import usePageTitle from "@/hooks/usePageTitle.js";
import { activeFilterCount, readFilters, SORT_OPTIONS, writeFilters } from "@/utils/shopFilters.js";
import AsyncContent from "@/components/AsyncContent/AsyncContent.jsx";
import DuduFigure from "@/components/DuduFigure/DuduFigure.jsx";
import DuduMessage from "@/components/DuduMessage/DuduMessage.jsx";
import ProductGrid from "@/components/ProductGrid/ProductGrid.jsx";
import ShopFilters from "@/components/ShopFilters/ShopFilters.jsx";
import NotFound from "@/pages/NotFound/NotFound.jsx";
import "./ShopPage.css";

/** Filter choices = only what exists in this category (sizes in shop order, colours once each, price range) */
function buildOptions(products, allSizes) {
  const sizeKeys = new Set(products.flatMap((product) => product.sizes));
  const colors = new Map(products.flatMap((product) => product.colors).map((color) => [color.key, color]));
  const prices = products.map((product) => product.price).filter((price) => price != null);
  return {
    sizes: allSizes.filter((size) => sizeKeys.has(size.key)),
    colors: [...colors.values()],
    priceRange: prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : null,
  };
}

function ShopHeader({ category, title, description, count }) {
  const { t, formatNumber } = useLanguage();
  const color = category?.color ?? "lavender";

  return (
    <header className="shop-header" data-tint={color}>
      <div className="shop-header-text">
        <h1 className="shop-header-title">{title}</h1>
        {description && <p className="shop-header-description">{description}</p>}
        {count != null && <p className="shop-header-count">{t("shop.count", { count: formatNumber(count) })}</p>}
      </div>
      <DuduFigure balloon={color} className="shop-header-dudu" />
    </header>
  );
}

export default function ShopPage() {
  const { category: categoryKey } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { t, localize, formatNumber } = useLanguage();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const query = searchParams.toString();
  const filters = readFilters(searchParams);

  const category = useAsync(() => (categoryKey ? getCategory(categoryKey) : Promise.resolve(null)), [categoryKey]);
  const sizes = useAsync(getSizes);
  const base = useAsync(() => getProducts({ category: categoryKey, tag: filters.tag }), [categoryKey, filters.tag]);
  const results = useAsync(() => getProducts({ category: categoryKey, ...filters }), [categoryKey, query]);

  const options = useMemo(
    () => (base.data && sizes.data ? buildOptions(base.data, sizes.data) : { sizes: [], colors: [], priceRange: null }),
    [base.data, sizes.data]
  );

  // titles: a category, a tag (/shop?tag=jackets) or everything
  const tagKey = `shop.tags.${filters.tag}`;
  const tagTitle = filters.tag ? (t(tagKey) === tagKey ? filters.tag : t(tagKey)) : null; // unknown tag → show it as is
  const title = category.data ? localize(category.data.name) : tagTitle ?? t("pages.shop.title");
  const description = category.data ? localize(category.data.description) : t("pages.shop.description");
  usePageTitle("pages.shop", { title, description });

  const applyFilters = (next) => setSearchParams(writeFilters(next), { replace: true, preventScrollReset: true });
  const clearFilters = () => applyFilters({ ...readFilters(new URLSearchParams()), tag: filters.tag, sort: filters.sort });
  const closeFilters = useCallback(() => setFiltersOpen(false), []);

  if (categoryKey && !category.loading && !category.data) return <NotFound />;

  const activeCount = activeFilterCount(filters);
  const resultCount = results.data?.length ?? 0;

  return (
    <main className="inner-page">
      <div className="page-container shop-page">
        <ShopHeader category={category.data} title={title} description={description} count={results.loading ? null : resultCount} />

        <div className="shop-layout">
          <ShopFilters
            filters={filters}
            options={options}
            resultCount={resultCount}
            onChange={applyFilters}
            onClear={clearFilters}
            open={filtersOpen}
            onClose={closeFilters}
          />

          <section className="shop-results" aria-label={t("shop.results")}>
            <div className="shop-toolbar">
              <button type="button" className="button button-secondary shop-filters-toggle" onClick={() => setFiltersOpen(true)}>
                {t("filters.open")}
                {activeCount > 0 && <span className="shop-filters-count">{formatNumber(activeCount)}</span>}
              </button>

              <label className="shop-sort">
                <span>{t("shop.sort")}</span>
                <select value={filters.sort} onChange={(event) => applyFilters({ ...filters, sort: event.target.value })}>
                  {SORT_OPTIONS.map((option) => (
                    <option key={option} value={option}>{t(`shop.sortOptions.${option}`)}</option>
                  ))}
                </select>
              </label>
            </div>

            <AsyncContent
              state={results}
              isEmpty={(products) => !products.length}
              empty={
                <DuduMessage title={t("shop.emptyTitle")} text={t("shop.emptyText")} balloon={category.data?.color ?? "peach"}>
                  {activeCount > 0 && (
                    <button type="button" className="button button-primary" onClick={clearFilters}>
                      {t("filters.clear")}
                    </button>
                  )}
                </DuduMessage>
              }
            >
              {(products) => <ProductGrid products={products} />}
            </AsyncContent>
          </section>
        </div>
      </div>
    </main>
  );
}
