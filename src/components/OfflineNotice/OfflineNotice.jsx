import { useEffect, useState } from "react";
import { useLanguage } from "@/context/LanguageContext.jsx";
import "./OfflineNotice.css";

/** "مفيش إنترنت دلوقتي" while the phone is offline (the basket and everything saved stay) */
export default function OfflineNotice() {
  const { t } = useLanguage();
  const [offline, setOffline] = useState(() => typeof navigator !== "undefined" && navigator.onLine === false);

  useEffect(() => {
    const update = () => setOffline(navigator.onLine === false);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  return (
    <p className="offline-notice" role="status" hidden={!offline}>
      <span aria-hidden="true">📡</span> {t("offline.text")}
    </p>
  );
}
