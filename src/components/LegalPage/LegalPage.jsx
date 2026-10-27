import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { LEGAL_UPDATED } from "@/config/legal.js";
import "./LegalPage.css";

// {placeholders} in the legal texts are filled from config / data (shop details, days, fees)
const fill = (text, params) => text.replace(/\{(\w+)\}/g, (match, name) => (name in params ? params[name] : match));

/**
 * Privacy / terms layout: header with the last-updated date, a table of contents
 * (beside the text on wide screens, folded at the top on phones), then short sections.
 * textKey = the locale group: { title, intro, sections: [{ id, title, paragraphs?, items? }] }
 * extras = { sectionId: <JSX shown at the end of that section> }
 */
export default function LegalPage({ textKey, params = {}, extras = {}, related }) {
  const { t, formatDate, formatNumber } = useLanguage();
  const sections = t(`${textKey}.sections`);
  const { hash } = useLocation();

  // a link like /privacy#children opens at that section (the page loads after the router scrolled)
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ block: "start" });
  }, [hash]);

  const contents = (
    <ol className="legal-toc-list">
      {sections.map((section) => (
        <li key={section.id}>
          <a href={`#${section.id}`}>{section.title}</a>
        </li>
      ))}
    </ol>
  );

  return (
    <main className="inner-page">
      <div className="page-container legal-page">
        <header className="legal-header">
          <h1 className="legal-title">{t(`${textKey}.title`)}</h1>
          <p className="legal-intro">{fill(t(`${textKey}.intro`), params)}</p>
          <p className="legal-updated">{t("legal.updated", { date: formatDate(`${LEGAL_UPDATED}T12:00:00`) })}</p>
        </header>

        <div className="legal-layout">
          <nav className="legal-toc" aria-label={t("legal.contents")}>
            <details className="legal-toc-phone">
              <summary>{t("legal.contents")}</summary>
              {contents}
            </details>
            <div className="legal-toc-wide">
              <p className="legal-toc-title">{t("legal.contents")}</p>
              {contents}
            </div>
          </nav>

          <article className="legal-body">
            {sections.map((section, index) => (
              <section key={section.id} id={section.id} className="legal-section" aria-labelledby={`${section.id}-title`}>
                <h2 id={`${section.id}-title`} className="legal-section-title">
                  <span className="legal-section-number" aria-hidden="true">{formatNumber(index + 1)}.</span> {section.title}
                </h2>
                {section.paragraphs?.map((paragraph) => <p key={paragraph}>{fill(paragraph, params)}</p>)}
                {section.items && (
                  <ul>
                    {section.items.map((item) => <li key={item}>{fill(item, params)}</li>)}
                  </ul>
                )}
                {extras[section.id]}
              </section>
            ))}
            {related && (
              <p className="legal-related">
                <Link to={related.to}>{related.label}</Link>
              </p>
            )}
          </article>
        </div>
      </div>
    </main>
  );
}
