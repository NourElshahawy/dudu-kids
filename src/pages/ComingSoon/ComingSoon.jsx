import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import usePageTitle from "@/hooks/usePageTitle.js";
import DuduMessage from "@/components/DuduMessage/DuduMessage.jsx";

// Temporary page for routes that are built in the next phases.
// pageKey = the page's group in locales "pages" (e.g. "cart")
export default function ComingSoon({ pageKey }) {
  const { t } = useLanguage();
  usePageTitle(`pages.${pageKey}`);

  return (
    <main className="inner-page">
      <div className="page-container">
        <DuduMessage title={t(`pages.${pageKey}.title`)} text={t("comingSoon.text")} balloon="mint" headingLevel={1}>
          <Link to="/" className="button button-primary">{t("common.backHome")}</Link>
        </DuduMessage>
      </div>
    </main>
  );
}
