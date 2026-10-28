import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { getProducts, getProductsByIds } from "@/services/products.js";
import { createGiftList } from "@/services/giftLists.js";
import useForm from "@/hooks/useForm.js";
import usePageTitle from "@/hooks/usePageTitle.js";
import { isSizeInStock } from "@/utils/product.js";
import { countdownText, giftListTitle } from "@/utils/giftList.js";
import MyGiftLists from "@/components/MyGiftLists/MyGiftLists.jsx";
import GiftBoxArt from "@/components/GiftBoxArt/GiftBoxArt.jsx";
import LegalConsent from "@/components/LegalConsent/LegalConsent.jsx";
import GiftListDetailsFields from "./GiftListDetailsFields.jsx";
import GiftItemsEditor from "./GiftItemsEditor.jsx";
import GiftPicker from "./GiftPicker.jsx";
import { addGiftItem, DETAILS_VALUES, detailsFromValues, itemsForSave, validateDetails } from "./giftListForm.js";
import "./GiftListNewPage.css";

const STEPS = ["details", "gifts", "review"];

const firstSizeInStock = (product) => product.sizes.find((size) => isSizeInStock(product, size));

function StepProgress({ step }) {
  const { t, formatNumber } = useLanguage();
  const current = STEPS.indexOf(step);

  return (
    <ol className="gift-new-steps">
      {STEPS.map((key, index) => (
        <li
          key={key}
          className={`gift-new-step ${index < current ? "gift-new-step-done" : ""} ${index === current ? "gift-new-step-current" : ""}`}
          aria-current={index === current ? "step" : undefined}
        >
          <span className="gift-new-step-number" aria-hidden="true">{index < current ? "✓" : formatNumber(index + 1)}</span>
          {t(`giftList.new.steps.${key}`)}
        </li>
      ))}
    </ol>
  );
}

export default function GiftListNewPage() {
  const { t, formatNumber, formatDate } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  usePageTitle("pages.giftListNew");

  const form = useForm(DETAILS_VALUES, validateDetails);
  const [step, setStep] = useState("details");
  const [items, setItems] = useState([]);
  const [creating, setCreating] = useState(false);
  const topRef = useRef(null);

  // the sebou' set is in the list from the start (it can be removed);
  // from a product page (?product=<id>&size=<size>) that piece is added too
  const productId = searchParams.get("product");
  const productSize = searchParams.get("size");
  useEffect(() => {
    let active = true;
    (async () => {
      const [set, fromProduct] = await Promise.all([
        getProducts({ category: "gifts" }),
        productId ? getProductsByIds([productId]) : Promise.resolve([]),
      ]);
      if (!active) return;
      let start = [];
      for (const product of fromProduct) {
        const size = product.sizes.includes(productSize) && isSizeInStock(product, productSize) ? productSize : firstSizeInStock(product);
        if (size) start = addGiftItem(start, { product, size, quantity: 1 });
      }
      for (const product of set) {
        const size = firstSizeInStock(product);
        if (size && !start.some((item) => item.productId === product.id)) start = addGiftItem(start, { product, size, quantity: 1 });
      }
      setItems((current) => (current.length ? current : start));
    })();
    return () => {
      active = false;
    };
  }, [productId, productSize]);

  const goTo = (next) => {
    setStep(next);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    topRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  };

  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const setQuantity = (id, quantity) => setItems((current) => current.map((item) => (item.id === id ? { ...item, quantity } : item)));
  const remove = (id) => setItems((current) => current.filter((item) => item.id !== id));

  const create = async () => {
    setCreating(true);
    const list = await createGiftList({
      ...detailsFromValues(form.values),
      items: itemsForSave(items),
    });
    navigate(`/gift-list/${list.id}`, { state: { created: true } });
  };

  const values = form.values;
  const previewList = { babyName: values.babyName.trim(), parentName: values.parentName.trim() };

  return (
    <main className="inner-page">
      <div ref={topRef} className="page-container gift-new-page">
        <header className="gift-new-intro">
          <GiftBoxArt className="gift-new-box" />
          <h1 className="gift-new-title">{t("giftList.new.title")}</h1>
          <p className="gift-new-text">{t("giftList.new.text")}</p>
        </header>

        <MyGiftLists compact />

        <StepProgress step={step} />

        {step === "details" && (
          <form className="gift-new-card" onSubmit={form.handleSubmit(() => goTo("gifts"))} noValidate>
            <h2 className="gift-new-card-title">{t("giftList.new.detailsTitle")}</h2>
            <GiftListDetailsFields form={form} />
            <div className="gift-new-actions">
              <button type="submit" className="button button-primary">{t("giftList.new.next")}</button>
            </div>
          </form>
        )}

        {step === "gifts" && (
          <section className="gift-new-gifts" aria-labelledby="gift-new-gifts-title">
            <h2 id="gift-new-gifts-title" className="gift-new-card-title">{t("giftList.new.giftsTitle")}</h2>
            <p className="gift-new-hint">{t("giftList.new.giftsHint")}</p>

            {items.length > 0 && (
              <details className="gift-new-chosen" open>
                <summary>{t("giftList.new.chosen", { count: formatNumber(count) })}</summary>
                <GiftItemsEditor items={items} onQuantity={setQuantity} onRemove={remove} />
              </details>
            )}

            <GiftPicker chosen={items} onAdd={(gift) => setItems((current) => addGiftItem(current, gift))} />

            {/* mini summary that stays at the bottom of the screen */}
            <div className="gift-new-summary-bar">
              <button type="button" className="gift-new-back" onClick={() => goTo("details")}>{t("giftList.new.back")}</button>
              <span className="gift-new-summary-count" role="status">
                🎁 {t("giftList.new.count", { count: formatNumber(count) })}
              </span>
              <button type="button" className="button button-primary" onClick={() => goTo("review")} disabled={!items.length}>
                {t("giftList.new.next")}
              </button>
            </div>
          </section>
        )}

        {step === "review" && (
          <section className="gift-new-card" aria-labelledby="gift-new-review-title">
            <h2 id="gift-new-review-title" className="gift-new-card-title">{t("giftList.new.reviewTitle")}</h2>

            <dl className="gift-new-review">
              <dt>{t("giftList.new.reviewName")}</dt>
              <dd>{giftListTitle(previewList, t)}</dd>
              <dt>{t("giftList.form.sebouDate")}</dt>
              <dd>
                <bdi>{formatDate(`${values.sebouDate}T12:00:00`)}</bdi> · <bdi>{countdownText(values.sebouDate, t, formatNumber)}</bdi>
              </dd>
              {values.message.trim() && (
                <>
                  <dt>{t("giftList.form.message")}</dt>
                  <dd>{values.message.trim()}</dd>
                </>
              )}
              <dt>{t("giftList.new.reviewAddress")}</dt>
              <dd>{values.wantsAddress ? t("giftList.new.addressYes") : t("giftList.new.addressNo")}</dd>
            </dl>
            <button type="button" className="gift-new-edit" onClick={() => goTo("details")}>{t("giftList.new.editDetails")}</button>

            <h3 className="gift-new-subtitle">{t("giftList.new.chosen", { count: formatNumber(count) })}</h3>
            <GiftItemsEditor items={items} onQuantity={setQuantity} onRemove={remove} />
            <button type="button" className="gift-new-edit" onClick={() => goTo("gifts")}>{t("giftList.new.addMore")}</button>

            <LegalConsent context="giftList" />
            <div className="gift-new-actions">
              <button type="button" className="gift-new-back" onClick={() => goTo("gifts")}>{t("giftList.new.back")}</button>
              <button type="button" className="button button-primary gift-new-create" onClick={create} disabled={!items.length || creating}>
                {creating ? t("giftList.new.creating") : t("giftList.new.create")}
              </button>
            </div>
          </section>
        )}

      </div>
    </main>
  );
}
