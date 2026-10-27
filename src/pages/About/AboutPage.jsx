import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import usePageTitle from "@/hooks/usePageTitle.js";
import InfoPage, { InfoSection } from "@/components/InfoPage/InfoPage.jsx";
import "./AboutPage.css";

export default function AboutPage() {
  const { t } = useLanguage();
  usePageTitle("pages.about");

  return (
    <InfoPage title={t("pages.about.title")} intro={t("aboutPage.intro")} balloon="peach">
      <InfoSection title={t("aboutPage.storyTitle")} id="about-story">
        {t("aboutPage.story").map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        {/* TODO: the shop's real story (who, since when, where) */}
        <p className="info-note">{t("aboutPage.placeholderNote")}</p>
      </InfoSection>

      <InfoSection title={t("aboutPage.promisesTitle")} id="about-promises">
        <ul className="about-promises">
          {t("aboutPage.promises").map((promise) => (
            <li key={promise.title} className="about-promise">
              <span className="about-promise-icon" aria-hidden="true">{promise.icon}</span>
              <span className="about-promise-title">{promise.title}</span>
              <span className="about-promise-text">{promise.text}</span>
            </li>
          ))}
        </ul>
      </InfoSection>

      <InfoSection title={t("aboutPage.duduTitle")} id="about-dudu">
        <p>{t("aboutPage.duduText")}</p>
        <div className="about-actions">
          <Link to="/shop" className="button button-primary">{t("nav.shopAll")}</Link>
          <Link to="/" className="button button-secondary">{t("aboutPage.walkWithDudu")}</Link>
        </div>
      </InfoSection>
    </InfoPage>
  );
}
