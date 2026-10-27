import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { getGovernorates } from "@/services/shipping.js";
import useAsync from "@/hooks/useAsync.js";
import usePageTitle from "@/hooks/usePageTitle.js";
import AsyncContent from "@/components/AsyncContent/AsyncContent.jsx";
import LegalPage from "@/components/LegalPage/LegalPage.jsx";
import { termsParams } from "./legalParams.js";

// DRAFT — TODO before launch: review by a lawyer. See config/legal.js.
export default function TermsPage() {
  const language = useLanguage();
  const { t } = language;
  const governorates = useAsync(getGovernorates);
  usePageTitle("pages.terms");

  return (
    <AsyncContent state={governorates}>
      {(list) => (
        <LegalPage
          textKey="termsPage"
          params={termsParams(t, language, list)}
          extras={{
            delivery: <p><Link to="/shipping">{t("legal.links.shipping")}</Link></p>,
            returns: <p><Link to="/returns">{t("legal.links.returns")}</Link></p>,
            giftLists: <p><Link to="/gift-list/new">{t("legal.links.giftList")}</Link></p>,
            duduAgain: <p><Link to="/dudu-again">{t("legal.links.duduAgain")}</Link></p>,
            contact: <p><Link to="/contact">{t("legal.links.contact")}</Link></p>,
          }}
          related={{ to: "/privacy", label: t("legal.links.privacy") }}
        />
      )}
    </AsyncContent>
  );
}
