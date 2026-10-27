import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import usePageTitle from "@/hooks/usePageTitle.js";
import InfoPage, { InfoSection } from "@/components/InfoPage/InfoPage.jsx";
import SizeChart from "@/components/SizeChart/SizeChart.jsx";
import { MeasureHeight, MeasureLength, MeasureWeight } from "./MeasureIllustrations.jsx";
import "./SizesPage.css";

const HOW_TO = [
  { key: "height", Illustration: MeasureHeight },
  { key: "length", Illustration: MeasureLength },
  { key: "weight", Illustration: MeasureWeight },
];

export default function SizesPage() {
  const { t } = useLanguage();
  usePageTitle("pages.sizes");

  return (
    <InfoPage title={t("pages.sizes.title")} intro={t("sizesPage.intro")} balloon="blue">
      <InfoSection title={t("sizesPage.chartTitle")} id="sizes-chart">
        <SizeChart />
        {/* TODO: replace the placeholder ranges in data/sizes.js with the shop's real measurements */}
        <p className="info-note">{t("sizesPage.placeholderNote")}</p>
      </InfoSection>

      <InfoSection title={t("sizesPage.howTitle")} id="sizes-how">
        <ul className="measure-cards">
          {HOW_TO.map(({ key, Illustration }) => (
            <li key={key} className="measure-card">
              <Illustration />
              <h3 className="measure-card-title">{t(`sizesPage.how.${key}.title`)}</h3>
              <p className="measure-card-text">{t(`sizesPage.how.${key}.text`)}</p>
            </li>
          ))}
        </ul>
      </InfoSection>

      <InfoSection title={t("sizesPage.tipsTitle")} id="sizes-tips">
        <ul>
          {t("sizesPage.tips").map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
        <p>
          {t("sizesPage.stillUnsure")} <Link to="/contact">{t("auth.contactUs")}</Link>
        </p>
      </InfoSection>
    </InfoPage>
  );
}
