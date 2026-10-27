import { useLanguage } from "@/context/LanguageContext.jsx";
import { countdownText, giftListTitle } from "@/utils/giftList.js";
import GiftBoxArt from "@/components/GiftBoxArt/GiftBoxArt.jsx";
import "./GiftListHeader.css";

/** Gift box + "لستة سبوع بيبي ليلى" + the date with a countdown + the parent's message */
export default function GiftListHeader({ list }) {
  const { t, formatDate, formatNumber } = useLanguage();

  return (
    <header className="gift-list-header">
      <GiftBoxArt className="gift-list-header-box" />
      <h1 className="gift-list-header-title">{giftListTitle(list, t)}</h1>
      <p className="gift-list-header-date">
        <span>{t("giftList.sebouOn", { date: formatDate(`${list.sebouDate}T12:00:00`) })}</span>
        <span className="gift-list-header-countdown">{countdownText(list.sebouDate, t, formatNumber)}</span>
      </p>
      {list.message && <p className="gift-list-header-message">“{list.message}”</p>}
    </header>
  );
}
