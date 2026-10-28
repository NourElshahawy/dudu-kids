import { useLanguage } from "@/context/LanguageContext.jsx";
import usePageTitle from "@/hooks/usePageTitle.js";
import { duduAgainCharities } from "@/config/shop.js";
import { InfoSection } from "@/components/InfoPage/InfoPage.jsx";
import { PrepareClothes, ReachChild, SendClothes } from "./DuduAgainIllustrations.jsx";
import RequestForm from "./RequestForm.jsx";
import "./DuduAgainPage.css";

const STEPS = [
  { key: "send", Drawing: SendClothes },
  { key: "prepare", Drawing: PrepareClothes },
  { key: "reach", Drawing: ReachChild },
];
const FAQ = ["which", "where", "rejected", "points", "pickup"];

/** Dudu between an outfit the child outgrew and the child it will keep warm (no photos of children in need) */
function Hero() {
  const { t } = useLanguage();
  return (
    <div className="dudu-again-hero-art" aria-hidden="true">
      <figure className="dudu-again-outfit dudu-again-outfit-old">
        <img src="/products/480/romper-gray-sailor.webp" alt="" />
        <figcaption>{t("duduAgain.hero.old")}</figcaption>
      </figure>
      <img src="/mascot/jump-400.webp" alt="" className="dudu-again-hero-dudu" />
      <figure className="dudu-again-outfit dudu-again-outfit-new">
        <img src="/products/480/jacket-pink-bear.webp" alt="" />
        <figcaption>{t("duduAgain.hero.new")}</figcaption>
      </figure>
    </div>
  );
}

/** The charities from config/shop.js — nothing while the list is still empty */
function Charities() {
  const { t, localize } = useLanguage();
  if (!duduAgainCharities.length) return null;
  return (
    <>
      <h3 className="dudu-again-subtitle">{t("duduAgain.charitiesTitle")}</h3>
      <ul className="dudu-again-charities">
        {duduAgainCharities.map((charity) => (
          <li key={charity.en ?? charity.ar}>{localize(charity)}</li>
        ))}
      </ul>
    </>
  );
}

export default function DuduAgainPage() {
  const { t, formatNumber } = useLanguage();
  usePageTitle("pages.duduAgain");

  return (
    <main className="inner-page">
      <div className="page-container dudu-again-page">
        <header className="dudu-again-hero">
          <Hero />
          <div className="dudu-again-hero-text">
            <h1 className="dudu-again-title">{t("duduAgain.headline")}</h1>
            <p className="dudu-again-lead">{t("duduAgain.intro")}</p>
            <a href="#dudu-again-request" className="button button-primary">{t("duduAgain.cta")}</a>
          </div>
        </header>

        <InfoSection title={t("duduAgain.howTitle")} id="dudu-again-how">
          <ol className="dudu-again-steps">
            {STEPS.map(({ key, Drawing }, index) => (
              <li key={key} className="dudu-again-step">
                <Drawing />
                <span className="dudu-again-step-number" aria-hidden="true">{formatNumber(index + 1)}</span>
                <h3 className="dudu-again-step-title">{t(`duduAgain.steps.${key}.title`)}</h3>
                <p className="dudu-again-step-text">{t(`duduAgain.steps.${key}.text`)}</p>
              </li>
            ))}
          </ol>
        </InfoSection>

        <InfoSection title={t("duduAgain.whereTitle")} id="dudu-again-where">
          <p>{t("duduAgain.whereText")}</p>
          <p className="dudu-again-promise">{t("duduAgain.wherePromise")}</p>
          <Charities />
          <p className="dudu-again-respect">{t("duduAgain.respect")}</p>
          <h3 className="dudu-again-subtitle">{t("duduAgain.points.title")}</h3>
          <p className="dudu-again-points">{t("duduAgain.points.text")}</p>
        </InfoSection>

        <InfoSection title={t("duduAgain.conditionsTitle")} id="dudu-again-conditions">
          <ul className="dudu-again-conditions">
            {t("duduAgain.conditionsList").map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </InfoSection>

        <InfoSection title={t("duduAgain.faqTitle")} id="dudu-again-faq">
          <div className="dudu-again-faq">
            {FAQ.map((key) => (
              <details key={key} className="dudu-again-faq-item" name="dudu-again-faq">
                <summary>{t(`duduAgain.faq.${key}.q`)}</summary>
                <p>{t(`duduAgain.faq.${key}.a`)}</p>
              </details>
            ))}
          </div>
        </InfoSection>

        <section id="dudu-again-request" className="dudu-again-request" aria-labelledby="dudu-again-request-title">
          <h2 id="dudu-again-request-title" className="dudu-again-request-title">{t("duduAgain.form.title")}</h2>
          <p className="dudu-again-lead">{t("duduAgain.form.intro")}</p>
          <RequestForm />
        </section>
      </div>
    </main>
  );
}
