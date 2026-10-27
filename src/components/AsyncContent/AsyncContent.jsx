import { useLanguage } from "@/context/LanguageContext.jsx";
import DuduMessage from "@/components/DuduMessage/DuduMessage.jsx";

/**
 * Loading / error / empty / ready — the same pattern on every page.
 *
 * const products = useAsync(() => getProducts({ category }), [category]);
 * <AsyncContent state={products} isEmpty={(list) => !list.length} empty={<DuduMessage ... />}>
 *   {(list) => <ProductGrid products={list} />}
 * </AsyncContent>
 */
export default function AsyncContent({ state, isEmpty, empty = null, children }) {
  const { t } = useLanguage();

  // on a refetch (filters changed) the previous result stays on screen instead of flashing the loader
  if (state.loading && state.data === undefined) {
    return (
      <div role="status">
        <DuduMessage text={t("common.loading")} balloon="blue" compact />
      </div>
    );
  }

  if (state.error) {
    return (
      <div role="alert">
        <DuduMessage text={t("common.error")} balloon="peach" compact>
          <button type="button" className="button button-primary" onClick={state.reload}>
            {t("common.retry")}
          </button>
        </DuduMessage>
      </div>
    );
  }

  if (isEmpty?.(state.data)) return empty;

  return children(state.data);
}
