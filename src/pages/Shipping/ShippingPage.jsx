import { useLanguage } from "@/context/LanguageContext.jsx";
import { getGovernorates } from "@/services/shipping.js";
import useAsync from "@/hooks/useAsync.js";
import usePageTitle from "@/hooks/usePageTitle.js";
import AsyncContent from "@/components/AsyncContent/AsyncContent.jsx";
import InfoPage, { InfoSection } from "@/components/InfoPage/InfoPage.jsx";
import "./ShippingPage.css";

export default function ShippingPage() {
  const { t, localize, formatNumber, formatPrice } = useLanguage();
  const governorates = useAsync(getGovernorates);
  usePageTitle("pages.shipping");

  return (
    <InfoPage title={t("pages.shipping.title")} intro={t("shippingPage.intro")} balloon="peach">
      <InfoSection title={t("shippingPage.howTitle")} id="shipping-how">
        <ol className="info-steps">
          {t("shippingPage.steps").map((step) => (
            <li key={step.title} className="info-step">
              <span className="info-step-title">{step.title}</span>
              <span className="info-step-text">{step.text}</span>
            </li>
          ))}
        </ol>
      </InfoSection>

      <InfoSection title={t("shippingPage.feesTitle")} id="shipping-fees">
        <AsyncContent state={governorates}>
          {(list) => (
            <div className="shipping-table-wrap">
              <table className="shipping-table">
                <thead>
                  <tr>
                    <th scope="col">{t("checkout.governorate")}</th>
                    <th scope="col">{t("cart.shipping")}</th>
                    <th scope="col">{t("shippingPage.days")}</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((entry) => (
                    <tr key={entry.key}>
                      <th scope="row">{localize(entry.name)}</th>
                      <td>{formatPrice(entry.fee)}</td>
                      <td>{t("shippingPage.daysRange", { from: formatNumber(entry.days[0]), to: formatNumber(entry.days[1]) })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </AsyncContent>
        {/* TODO: real fees and delivery times live in data/shipping.js */}
        <p className="info-note">{t("shippingPage.placeholderNote")}</p>
      </InfoSection>

      <InfoSection title={t("shippingPage.notesTitle")} id="shipping-notes">
        <ul>
          {t("shippingPage.notes").map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </InfoSection>
    </InfoPage>
  );
}
