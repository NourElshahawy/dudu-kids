import { useLanguage } from "@/context/LanguageContext.jsx";
import { getSizes } from "@/services/catalog.js";
import useAsync from "@/hooks/useAsync.js";
import AsyncContent from "@/components/AsyncContent/AsyncContent.jsx";
import "./SizeChart.css";

/** Size table from sizes.js. highlight = size keys to mark (e.g. the product's sizes) */
export default function SizeChart({ highlight = [] }) {
  const { t, localize, formatNumber } = useLanguage();
  const sizes = useAsync(getSizes);
  const range = ([from, to]) => `${formatNumber(from)}–${formatNumber(to)}`;

  return (
    <AsyncContent state={sizes}>
      {(list) => (
        <div className="size-chart">
          {/* the table scrolls inside its own box on narrow screens, never the page */}
          <div className="size-chart-scroll" tabIndex={0} role="region" aria-label={t("sizeChart.size")}>
            <table>
              <thead>
                <tr>
                  <th scope="col">{t("sizeChart.size")}</th>
                  <th scope="col">{t("sizeChart.height")}</th>
                  <th scope="col">{t("sizeChart.weight")}</th>
                </tr>
              </thead>
              <tbody>
                {list.map((size) => (
                  <tr key={size.key} className={highlight.includes(size.key) ? "size-chart-highlight" : ""}>
                    <th scope="row">{localize(size.label)}</th>
                    <td>{range(size.heightCm)}</td>
                    <td>{range(size.weightKg)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="size-chart-note">{t("sizeChart.note")}</p>
        </div>
      )}
    </AsyncContent>
  );
}
