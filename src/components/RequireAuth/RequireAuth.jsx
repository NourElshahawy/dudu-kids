import { useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import DuduMessage from "@/components/DuduMessage/DuduMessage.jsx";

/**
 * Guards /account/*: visitors go to the login page and come back here afterwards.
 * Someone who logs out while on an account page goes home instead.
 */
export default function RequireAuth() {
  const { user, loading } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();
  const [wasLoggedIn, setWasLoggedIn] = useState(false);
  if (user && !wasLoggedIn) setWasLoggedIn(true);

  if (loading) {
    return (
      <main className="inner-page" role="status">
        <DuduMessage text={t("common.loading")} balloon="blue" compact />
      </main>
    );
  }

  if (!user) {
    if (wasLoggedIn) return <Navigate to="/" replace />;
    return <Navigate to="/account/login" replace state={{ from: location.pathname + location.search }} />;
  }

  return <Outlet />;
}
