import { useLanguage } from "@/context/LanguageContext.jsx";
import { smallImage } from "@/utils/image.js";

const FILTERS = ["all", "girls", "boys", "newborn"];

/**
 * Filter chips + a scrollable row (phones) / grid (desktop) of pieces.
 * A thumbnail can be dragged onto Dudu, or tapped / pressed with Enter or Space.
 */
export default function ProductTray({ products, filter, onFilter, wornIds, draggingId, onPointerDown, onChoose }) {
  const { t, localize } = useLanguage();

  return (
    <div className="dress-tray">
      <div className="dress-filters" role="group" aria-label={t("dressDudu.filtersLabel")}>
        {FILTERS.map((key) => (
          <button
            key={key}
            type="button"
            className="dress-filter"
            aria-pressed={filter === key}
            onClick={() => onFilter(key)}
          >
            {t(`dressDudu.filters.${key}`)}
          </button>
        ))}
      </div>

      <ul className="dress-tray-list">
        {products.map((product) => {
          const name = localize(product.name);
          const worn = wornIds.includes(product.id);
          return (
            <li key={product.id}>
              <button
                type="button"
                className={`dress-tray-item ${worn ? "dress-tray-item-worn" : ""} ${draggingId === product.id ? "dress-tray-item-dragging" : ""}`}
                data-category={product.category}
                aria-label={t(worn ? "dressDudu.wearingNamed" : "dressDudu.dressNamed", { name })}
                aria-pressed={worn}
                onPointerDown={(event) => onPointerDown(product, event)}
                onClick={(event) => onChoose(product, event.currentTarget)}
              >
                <img src={smallImage(product.images[0])} alt="" draggable="false" loading="lazy" />
                {worn && <span className="dress-tray-check" aria-hidden="true">✓</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
