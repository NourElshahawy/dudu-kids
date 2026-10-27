import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import LegalConsent from "@/components/LegalConsent/LegalConsent.jsx";
import { useAuth } from "@/context/AuthContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import useForm from "@/hooks/useForm.js";
import usePageTitle from "@/hooks/usePageTitle.js";
import { normalizeEgyptianPhone } from "@/utils/validation.js";
import FormField from "@/components/FormField/FormField.jsx";
import PasswordInput from "@/components/PasswordInput/PasswordInput.jsx";
import AuthCard from "./AuthCard.jsx";
import { validateRegister } from "./authForms.js";

const EMPTY = { name: "", email: "", phone: "", password: "", confirm: "" };

export default function RegisterPage() {
  const { user, register } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const from = location.state?.from ?? "/account";
  const form = useForm(EMPTY, validateRegister);
  const [authError, setAuthError] = useState(null);
  const [busy, setBusy] = useState(false);
  usePageTitle("pages.register");

  if (user && !busy) return <Navigate to={from} replace />;

  const submit = async ({ name, email, phone, password }) => {
    setBusy(true);
    setAuthError(null);
    try {
      await register({ name, email, phone: normalizeEgyptianPhone(phone), password });
      navigate(from, { replace: true });
    } catch (error) {
      setAuthError(error.code ?? "auth.generic");
      setBusy(false);
    }
  };

  return (
    <AuthCard
      title={t("auth.registerTitle")}
      text={t("auth.registerText")}
      balloon="mint"
      footer={
        <p>
          {t("auth.haveAccount")} <Link to="/account/login" state={{ from }}>{t("auth.login")}</Link>
        </p>
      }
    >
      <form className="auth-form" onSubmit={form.handleSubmit(submit)} noValidate>
        {authError && <p className="auth-error" role="alert">{t(authError)}</p>}
        <FormField label={t("checkout.name")} name="name" error={form.error("name")}>
          <input {...form.field("name")} type="text" autoComplete="name" maxLength={80} />
        </FormField>
        <FormField label={t("checkout.email")} name="email" error={form.error("email")}>
          <input {...form.field("email")} type="email" autoComplete="email" dir="ltr" maxLength={120} />
        </FormField>
        <FormField label={t("checkout.phone")} name="phone" error={form.error("phone")}>
          <input {...form.field("phone")} type="tel" inputMode="tel" autoComplete="tel" dir="ltr" placeholder="01XXXXXXXXX" maxLength={20} />
        </FormField>
        <FormField label={t("auth.password")} name="password" error={form.error("password")} hint={t("auth.passwordHint")}>
          <PasswordInput {...form.field("password")} autoComplete="new-password" />
        </FormField>
        <FormField label={t("auth.confirmPassword")} name="confirm" error={form.error("confirm")}>
          <PasswordInput {...form.field("confirm")} autoComplete="new-password" />
        </FormField>
        <button type="submit" className="button button-primary" disabled={busy}>
          {t(busy ? "auth.creating" : "auth.createAccount")}
        </button>
        <LegalConsent context="register" />
        <p className="auth-note">{t("auth.mockNote")}</p>
      </form>
    </AuthCard>
  );
}
