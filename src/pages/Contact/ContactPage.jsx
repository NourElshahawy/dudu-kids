import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { sendContactMessage } from "@/services/contact.js";
import useForm from "@/hooks/useForm.js";
import usePageTitle from "@/hooks/usePageTitle.js";
import { nameError, normalizeEgyptianPhone, phoneError } from "@/utils/validation.js";
import { shopInfo, whatsappLink } from "@/config/shop.js";
import DuduMessage from "@/components/DuduMessage/DuduMessage.jsx";
import FormField from "@/components/FormField/FormField.jsx";
import InfoPage, { InfoSection } from "@/components/InfoPage/InfoPage.jsx";
import "./ContactPage.css";

const TOPICS = ["order", "sizes", "exchange", "other"];
const EMPTY = { name: "", phone: "", topic: "", orderNumber: "", message: "" };
const MIN_MESSAGE = 10;

function validateContact(values) {
  const errors = {};
  const checks = {
    name: nameError(values.name),
    phone: phoneError(values.phone),
    topic: values.topic ? null : "validation.topic",
    message: values.message.trim().length >= MIN_MESSAGE ? null : "validation.messageShort",
  };
  for (const [field, message] of Object.entries(checks)) if (message) errors[field] = message;
  return errors;
}

/** WhatsApp, phone, email, hours — only what the shop has filled in config/shop.js */
function OtherWays() {
  const { t, localize } = useLanguage();
  const whatsapp = whatsappLink(t("contactPage.whatsappMessage"));

  return (
    <InfoSection title={t("contactPage.otherWaysTitle")} id="contact-other">
      {whatsapp ? (
        <a href={whatsapp} className="button contact-whatsapp" target="_blank" rel="noopener noreferrer">
          <span aria-hidden="true">💬</span> {t("contactPage.whatsapp")}
        </a>
      ) : (
        <button type="button" className="button contact-whatsapp" disabled>
          <span aria-hidden="true">💬</span> {t("contactPage.whatsapp")} · {t("common.soon")}
        </button>
      )}
      <dl className="contact-details">
        {shopInfo.phone && (
          <>
            <dt>{t("checkout.phone")}</dt>
            <dd><a href={`tel:${shopInfo.phone}`} dir="ltr">{shopInfo.phone}</a></dd>
          </>
        )}
        {shopInfo.email && (
          <>
            <dt>{t("checkout.email")}</dt>
            <dd><a href={`mailto:${shopInfo.email}`} dir="ltr">{shopInfo.email}</a></dd>
          </>
        )}
        {shopInfo.workingHours && (
          <>
            <dt>{t("contactPage.hours")}</dt>
            <dd>{localize(shopInfo.workingHours)}</dd>
          </>
        )}
      </dl>
      {/* TODO: fill whatsappNumber, phone, email and workingHours in config/shop.js */}
      {!shopInfo.phone && !shopInfo.email && <p className="info-note">{t("contactPage.detailsSoon")}</p>}
    </InfoSection>
  );
}

export default function ContactPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const form = useForm(EMPTY, validateContact);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  usePageTitle("pages.contact");

  // logged in: we already know who is writing
  useEffect(() => {
    if (user) form.fillEmpty({ name: user.name, phone: user.phone });
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const send = async (values) => {
    setSending(true);
    await sendContactMessage({
      name: values.name.trim(),
      phone: normalizeEgyptianPhone(values.phone),
      topic: values.topic,
      orderNumber: values.orderNumber.trim() || null,
      message: values.message.trim(),
      userId: user?.id ?? null,
    });
    setSending(false);
    setSent(true);
  };

  const writeAgain = () => {
    form.reset({ ...EMPTY, name: form.values.name, phone: form.values.phone });
    setSent(false);
  };

  return (
    <InfoPage title={t("pages.contact.title")} intro={t("contactPage.intro")} balloon="lavender">
      <div className="contact-layout">
        <InfoSection title={t("contactPage.formTitle")} id="contact-form">
          {sent ? (
            <div role="status">
              <DuduMessage title={t("contactPage.sentTitle")} text={t("contactPage.sentText")} balloon={null} compact>
                <button type="button" className="button button-secondary" onClick={writeAgain}>{t("contactPage.writeAgain")}</button>
              </DuduMessage>
            </div>
          ) : (
            <form className="contact-form" onSubmit={form.handleSubmit(send)} noValidate>
              <FormField label={t("checkout.name")} name="name" error={form.error("name")}>
                <input {...form.field("name")} type="text" autoComplete="name" maxLength={80} />
              </FormField>
              <FormField label={t("checkout.phone")} name="phone" error={form.error("phone")}>
                <input {...form.field("phone")} type="tel" inputMode="tel" autoComplete="tel" dir="ltr" placeholder="01XXXXXXXXX" maxLength={20} />
              </FormField>
              <FormField label={t("contactPage.topic")} name="topic" error={form.error("topic")}>
                <select {...form.field("topic")}>
                  <option value="">{t("contactPage.chooseTopic")}</option>
                  {TOPICS.map((topic) => (
                    <option key={topic} value={topic}>{t(`contactPage.topics.${topic}`)}</option>
                  ))}
                </select>
              </FormField>
              <FormField label={t("contactPage.orderNumber")} name="orderNumber" optional>
                <input {...form.field("orderNumber")} type="text" dir="ltr" placeholder="DK-..." maxLength={20} />
              </FormField>
              <FormField label={t("contactPage.message")} name="message" error={form.error("message")}>
                <textarea {...form.field("message")} rows={5} maxLength={1000} />
              </FormField>
              <button type="submit" className="button button-primary" disabled={sending}>{t("contactPage.send")}</button>
              <p className="contact-preview-note">{t("contactPage.previewNote")}</p>
            </form>
          )}
        </InfoSection>

        <OtherWays />
      </div>
    </InfoPage>
  );
}
