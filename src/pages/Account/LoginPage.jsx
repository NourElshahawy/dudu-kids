import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import useForm from "@/hooks/useForm.js";
import usePageTitle from "@/hooks/usePageTitle.js";
import FormField from "@/components/FormField/FormField.jsx";
import PasswordInput from "@/components/PasswordInput/PasswordInput.jsx";
import AuthCard from "./AuthCard.jsx";
import { validateLogin } from "./authForms.js";

export default function LoginPage() {
  const { user, login } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const from = location.state?.from ?? "/account";
  const form = useForm({ email: "", password: "" }, validateLogin);
  const [authError, setAuthError] = useState(null);
  const [busy, setBusy] = useState(false);
  usePageTitle("pages.login");

  // already logged in (and not in the middle of logging in): straight to the account
  if (user && !busy) return <Navigate to={from} replace />;

  const submit = async (values) => {
    setBusy(true);
    setAuthError(null);
    try {
      await login(values);
      navigate(from, { replace: true });
    } catch (error) {
      setAuthError(error.code ?? "auth.generic");
      setBusy(false);
    }
  };

  return (
    <AuthCard
      title={t("auth.loginTitle")}
      text={t("auth.loginText")}
      balloon="lavender"
      footer={
        <p>
          {t("auth.noAccount")} <Link to="/account/register" state={{ from }}>{t("auth.createAccount")}</Link>
        </p>
      }
    >
      <form className="auth-form" onSubmit={form.handleSubmit(submit)} noValidate>
        {authError && <p className="auth-error" role="alert">{t(authError)}</p>}
        <FormField label={t("checkout.email")} name="email" error={form.error("email")}>
          <input {...form.field("email")} type="email" autoComplete="email" dir="ltr" />
        </FormField>
        <FormField label={t("auth.password")} name="password" error={form.error("password")}>
          <PasswordInput {...form.field("password")} autoComplete="current-password" />
        </FormField>
        <button type="submit" className="button button-primary" disabled={busy}>
          {t(busy ? "auth.loggingIn" : "auth.login")}
        </button>
        <p className="auth-note">
          {t("auth.forgotPassword")} <Link to="/contact">{t("auth.contactUs")}</Link>
        </p>
      </form>
    </AuthCard>
  );
}
