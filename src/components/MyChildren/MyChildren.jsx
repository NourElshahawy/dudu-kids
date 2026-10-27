import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { useChildName, useChildProfiles } from "@/context/ChildProfilesContext.jsx";
import { getSizes } from "@/services/catalog.js";
import useAsync from "@/hooks/useAsync.js";
import { currentSizeOf } from "@/utils/growth.js";
import "./MyChildren.css";

/** "أطفالي" on the account page: each child with their size, all linking to "دودو بيكبر معاك" */
export default function MyChildren() {
  const { t, localize } = useLanguage();
  const { profiles, ready } = useChildProfiles();
  const childName = useChildName();
  const sizes = useAsync(getSizes);

  return (
    <section className="my-children" aria-labelledby="my-children-title">
      <h2 id="my-children-title" className="my-children-title">{t("grow.mine.title")}</h2>
      {ready && profiles.length > 0 && sizes.data ? (
        <ul className="my-children-list">
          {profiles.map((profile) => (
            <li key={profile.id} className="my-children-item">
              <span className="my-children-name">{childName(profile)}</span>
              <span className="my-children-size">{localize(currentSizeOf(sizes.data, profile).label)}</span>
            </li>
          ))}
        </ul>
      ) : (
        ready && <p className="my-children-empty">{t("grow.mine.empty")}</p>
      )}
      <Link to="/grow-with-dudu" className="button button-secondary my-children-link">
        {profiles.length ? t("grow.mine.open") : t("grow.mine.add")}
      </Link>
    </section>
  );
}
