import { useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { useChildName, useChildProfiles } from "@/context/ChildProfilesContext.jsx";
import usePageTitle from "@/hooks/usePageTitle.js";
import DuduMessage from "@/components/DuduMessage/DuduMessage.jsx";
import Modal from "@/components/Modal/Modal.jsx";
import GrowRuler from "./GrowRuler.jsx";
import ChildForm from "./ChildForm.jsx";
import ChildResult from "./ChildResult.jsx";
import "./GrowWithDuduPage.css";

/** "دودو بيكبر معاك": add your children, see when they'll need the next size */
export default function GrowWithDuduPage() {
  const { t } = useLanguage();
  const { profiles, ready, create, update, remove, removeAll } = useChildProfiles();
  const childName = useChildName();
  usePageTitle("pages.growWithDudu");

  const [selectedId, setSelectedId] = useState(null);
  const [mode, setMode] = useState("view"); // view | add | edit
  const [confirm, setConfirm] = useState(null); // "one" | "all"
  const [cleared, setCleared] = useState(false);

  const selected = profiles.find((profile) => profile.id === selectedId) ?? profiles[0] ?? null;
  const showForm = mode !== "view" || !profiles.length;

  const handleSave = async (input) => {
    if (mode === "edit" && selected) {
      await update(selected.id, input);
    } else {
      const profile = await create(input);
      setSelectedId(profile.id);
    }
    setCleared(false);
    setMode("view");
  };

  const handleConfirm = async () => {
    if (confirm === "all") {
      await removeAll();
      setCleared(true);
    } else if (selected) {
      await remove(selected.id);
      setSelectedId(null);
    }
    setConfirm(null);
    setMode("view");
  };

  return (
    <main className="inner-page">
      <div className="page-container grow-page">
        <header className="grow-intro">
          <GrowRuler />
          <div className="grow-intro-text">
            <h1 className="grow-title">{t("pages.growWithDudu.title")}</h1>
            <p className="grow-lead">{t("grow.intro")}</p>
          </div>
        </header>

        {ready && profiles.length > 0 && (
          <nav className="grow-children" aria-label={t("grow.childrenLabel")}>
            {profiles.map((profile) => (
              <button
                key={profile.id}
                type="button"
                className="grow-child-chip"
                aria-pressed={mode !== "add" && selected?.id === profile.id}
                onClick={() => {
                  setSelectedId(profile.id);
                  setMode("view");
                }}
              >
                <span aria-hidden="true">{profile.sex === "girl" ? "👧" : profile.sex === "boy" ? "👦" : "👶"}</span>
                {childName(profile)}
              </button>
            ))}
            <button type="button" className="grow-child-chip grow-child-add" aria-pressed={mode === "add"} onClick={() => setMode("add")}>
              + {t("grow.addChild")}
            </button>
          </nav>
        )}

        {cleared && !profiles.length && (
          <DuduMessage title={t("grow.clearedTitle")} text={t("grow.clearedText")} balloon="mint" compact />
        )}

        {ready &&
          (showForm ? (
            <ChildForm
              key={mode === "edit" ? selected?.id : "new"}
              profile={mode === "edit" ? selected : null}
              onSave={handleSave}
              onCancel={profiles.length ? () => setMode("view") : null}
            />
          ) : (
            selected && (
              <ChildResult
                key={selected.id}
                profile={selected}
                onEdit={() => setMode("edit")}
                onDelete={() => setConfirm("one")}
              />
            )
          ))}

        <section className="grow-privacy" aria-labelledby="grow-privacy-title">
          <h2 id="grow-privacy-title" className="grow-privacy-title">{t("grow.privacy.title")}</h2>
          <p>
            {t("grow.privacy.text")} <Link to="/privacy#children" className="grow-privacy-link">{t("grow.privacy.more")}</Link>
          </p>
          {profiles.length > 0 && (
            <button type="button" className="grow-privacy-delete" onClick={() => setConfirm("all")}>
              {t("grow.privacy.deleteAll")}
            </button>
          )}
        </section>
      </div>

      <Modal
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        title={confirm === "all" ? t("grow.confirm.allTitle") : t("grow.confirm.oneTitle", { name: childName(selected) })}
      >
        <p>{confirm === "all" ? t("grow.confirm.allText") : t("grow.confirm.oneText")}</p>
        <div className="grow-confirm-actions">
          <button type="button" className="button button-secondary" onClick={() => setConfirm(null)}>{t("grow.confirm.no")}</button>
          <button type="button" className="button grow-confirm-yes" onClick={handleConfirm}>{t("grow.confirm.yes")}</button>
        </div>
      </Modal>
    </main>
  );
}
