import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext.jsx";
import "./PasswordInput.css";

/** Password input with a show / hide button. Takes the same props as an <input>. */
export default function PasswordInput(props) {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);

  return (
    // the whole control is left-to-right (like the password itself), so the eye always sits at the end of the text
    <div className="password-input" dir="ltr">
      <input {...props} type={visible ? "text" : "password"} />
      <button
        type="button"
        className="password-input-toggle"
        onClick={() => setVisible((current) => !current)}
        aria-pressed={visible}
        aria-label={t(visible ? "auth.hidePassword" : "auth.showPassword")}
      >
        {visible ? "🙈" : "👁"}
      </button>
    </div>
  );
}
