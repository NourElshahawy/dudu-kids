import { useEffect } from "react";
import { useRouteError } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import DuduMessage from "@/components/DuduMessage/DuduMessage.jsx";

// a page file that no longer exists after a new deploy (old tab, new site)
const isOldVersion = (error) => /dynamically imported module|Importing a module script failed|Unable to preload|Failed to fetch/i.test(String(error?.message ?? error));

/**
 * Something broke while showing a page (the router's errorElement). Friendly Dudu instead of a blank screen.
 * "ارجعي للرئيسية" is a full page load on purpose: it starts the app fresh.
 */
export default function ErrorPage() {
  const error = useRouteError();
  const { t } = useLanguage();
  const oldVersion = isOldVersion(error);

  useEffect(() => {
    document.title = `${t("errorPage.title")} | ${t("common.brand")}`;
  }, [t]);

  return (
    <main className="inner-page">
      <div className="page-container">
        <DuduMessage
          title={t(oldVersion ? "errorPage.updatedTitle" : "errorPage.title")}
          text={t(oldVersion ? "errorPage.updatedText" : "errorPage.text")}
          balloon="peach"
          headingLevel={1}
        >
          <button type="button" className="button button-primary" onClick={() => window.location.reload()}>
            {t("errorPage.reload")}
          </button>
          <a href="/" className="button button-secondary">{t("common.backHome")}</a>
        </DuduMessage>
      </div>
    </main>
  );
}
