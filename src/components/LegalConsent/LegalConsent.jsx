import { Fragment } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import "./LegalConsent.css";

/** "بتأكيد الطلب انتي موافقة على الشروط والأحكام وسياسة الخصوصية" — context = checkout | register | giftList */
export default function LegalConsent({ context }) {
  const { t } = useLanguage();
  const links = {
    "{terms}": <Link to="/terms">{t("legal.links.terms")}</Link>,
    "{privacy}": <Link to="/privacy">{t("legal.links.privacy")}</Link>,
  };

  return (
    <p className="legal-consent">
      {t(`legal.consent.${context}`)
        .split(/(\{terms\}|\{privacy\})/)
        .map((part, index) => <Fragment key={index}>{links[part] ?? part}</Fragment>)}
    </p>
  );
}
