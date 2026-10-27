import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import usePageTitle from "@/hooks/usePageTitle.js";
import { policies } from "@/config/shop.js";
import InfoPage, { InfoSection } from "@/components/InfoPage/InfoPage.jsx";

export default function ReturnsPage() {
  const { t, formatNumber } = useLanguage();
  usePageTitle("pages.returns");
  const exchangeDays = formatNumber(policies.exchangeDays);

  return (
    <InfoPage title={t("pages.returns.title")} intro={t("returnsPage.intro", { days: exchangeDays })} balloon="mint">
      <InfoSection title={t("returnsPage.howTitle")} id="returns-how">
        <ol className="info-steps">
          {t("returnsPage.steps").map((step) => (
            <li key={step.title} className="info-step">
              <span className="info-step-title">{step.title}</span>
              <span className="info-step-text">{step.text}</span>
            </li>
          ))}
        </ol>
      </InfoSection>

      <InfoSection title={t("returnsPage.conditionsTitle")} id="returns-conditions">
        <ul>
          <li>{t("returnsPage.withinDays", { days: exchangeDays })}</li>
          {t("returnsPage.conditions").map((condition) => (
            <li key={condition}>{condition}</li>
          ))}
        </ul>
      </InfoSection>

      <InfoSection title={t("returnsPage.refundTitle")} id="returns-refund">
        <p>{t("returnsPage.refundText", { days: formatNumber(policies.refundDays) })}</p>
        <p>{t("returnsPage.feesText")}</p>
        {/* TODO: confirm the whole policy (periods, who pays the courier, refund method) with the shop */}
        <p className="info-note">{t("returnsPage.placeholderNote")}</p>
      </InfoSection>

      <InfoSection title={t("returnsPage.helpTitle")} id="returns-help">
        <p>{t("returnsPage.helpText")}</p>
        <div>
          <Link to="/contact" className="button button-primary">{t("footer.contact")}</Link>
        </div>
      </InfoSection>
    </InfoPage>
  );
}
