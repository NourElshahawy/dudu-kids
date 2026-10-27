import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import usePageTitle from "@/hooks/usePageTitle.js";
import LegalPage from "@/components/LegalPage/LegalPage.jsx";
import { contactLine } from "./legalParams.js";

// DRAFT — TODO before launch: review by a lawyer (Law 151 of 2020). See config/legal.js.
export default function PrivacyPage() {
  const { t } = useLanguage();
  usePageTitle("pages.privacy");

  return (
    <LegalPage
      textKey="privacyPage"
      params={{ contact: contactLine(t) }}
      extras={{
        children: <p><Link to="/grow-with-dudu">{t("legal.links.grow")}</Link></p>,
        rights: <p><Link to="/contact">{t("legal.links.contact")}</Link></p>,
        contact: <p><Link to="/contact">{t("legal.links.contact")}</Link></p>,
      }}
      related={{ to: "/terms", label: t("legal.links.terms") }}
    />
  );
}
