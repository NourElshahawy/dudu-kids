import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import usePageTitle from "@/hooks/usePageTitle.js";
import { policies } from "@/config/shop.js";
import InfoPage from "@/components/InfoPage/InfoPage.jsx";
import "./FaqPage.css";

export default function FaqPage() {
  const { t, tn } = useLanguage();
  usePageTitle("pages.faq");

  // answers may mention the policy numbers from config/shop.js
  const fill = (text) =>
    text.replace("{exchangeDays}", tn("plural.days", policies.exchangeDays)).replace("{refundDays}", tn("plural.days", policies.refundDays));

  return (
    <InfoPage title={t("pages.faq.title")} intro={t("faqPage.intro")} balloon="mint">
      {t("faqPage.groups").map((group, groupIndex) => (
        <section key={group.title} className="faq-group" aria-labelledby={`faq-group-${groupIndex}`}>
          <h2 id={`faq-group-${groupIndex}`} className="faq-group-title">{group.title}</h2>
          {group.items.map((item) => (
            // same name = only one answer open at a time (where supported)
            <details key={item.q} className="faq-item" name="faq">
              <summary className="faq-question">{item.q}</summary>
              <div className="faq-answer">
                <p>{fill(item.a)}</p>
                {item.link && (
                  <Link to={item.link.to} className="faq-link">{item.link.label}</Link>
                )}
              </div>
            </details>
          ))}
        </section>
      ))}

      <section className="faq-more">
        <p>{t("faqPage.more")}</p>
        <Link to="/contact" className="button button-primary">{t("footer.contact")}</Link>
      </section>
    </InfoPage>
  );
}
