import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext.jsx";
import { useCart } from "@/context/CartContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { getGovernorates } from "@/services/shipping.js";
import { createOrder, prepareOrder } from "@/services/orders.js";
import { getSizes } from "@/services/catalog.js";
import { getAddresses } from "@/services/addresses.js";
import { getGiftList } from "@/services/giftLists.js";
import useAsync from "@/hooks/useAsync.js";
import useForm from "@/hooks/useForm.js";
import usePageTitle from "@/hooks/usePageTitle.js";
import { normalizeEgyptianPhone } from "@/utils/validation.js";
import { giftListTitle } from "@/utils/giftList.js";
import { buildOrderMessage, openWhatsapp } from "@/utils/whatsappOrder.js";
import { shopWhatsapp, whatsappLink } from "@/config/shop.js";
import DuduMessage from "@/components/DuduMessage/DuduMessage.jsx";
import LegalConsent from "@/components/LegalConsent/LegalConsent.jsx";
import FormField from "@/components/FormField/FormField.jsx";
import AddressFields from "@/components/AddressFields/AddressFields.jsx";
import { addressToValues, cleanAddress } from "@/components/AddressFields/addressForm.js";
import SavedAddressPicker from "./SavedAddressPicker.jsx";
import CheckoutSummary from "./CheckoutSummary.jsx";
import PaymentOptions from "./PaymentOptions.jsx";
import { INITIAL_VALUES, STEPS, validateCheckout } from "./checkoutForm.js";
import "./CheckoutPage.css";

function CheckoutMessage({ title, text, children }) {
  return (
    <main className="inner-page">
      <div className="page-container">
        <DuduMessage title={title} text={text} balloon="peach" headingLevel={1}>{children}</DuduMessage>
      </div>
    </main>
  );
}

/** 1 بياناتك → 2 العنوان → 3 الدفع, on one page. A step turns green when its fields are valid. */
function CheckoutSteps({ errors }) {
  const { t, formatNumber } = useLanguage();
  return (
    <ol className="checkout-steps">
      {STEPS.map((step, index) => {
        const done = step.fields.every((field) => !errors[field]);
        return (
          <li key={step.key} className={`checkout-step ${done ? "checkout-step-done" : ""}`}>
            <span className="checkout-step-number" aria-hidden="true">{done ? "✓" : formatNumber(index + 1)}</span>
            {t(`checkout.steps.${step.key}`)}
          </li>
        );
      })}
    </ol>
  );
}

export default function CheckoutPage() {
  const { items, ready, subtotal, missingSizes, clearCart } = useCart();
  const { user } = useAuth();
  const { t, tn, localize, formatRange } = useLanguage();
  const navigate = useNavigate();
  const governorates = useAsync(getGovernorates);
  const sizes = useAsync(getSizes); // size names for the WhatsApp message
  const savedAddresses = useAsync(() => (user ? getAddresses(user.id) : Promise.resolve([])), [user?.id]);

  // gifts from a "لستة السبوع": the list's address can be used (never shown) when they all come from one list
  const giftItems = items.filter((item) => item.gift);
  const hasGifts = giftItems.length > 0;
  const giftListIds = [...new Set(giftItems.map((item) => item.gift.listId))];
  const singleListId = giftListIds.length === 1 ? giftListIds[0] : null;
  const giftList = useAsync(() => (singleListId ? getGiftList(singleListId) : Promise.resolve(null)), [singleListId]);
  const canSendToParent = Boolean(giftList.data?.hasAddress);

  const form = useForm(INITIAL_VALUES, (values) =>
    validateCheckout(values, { hasGifts, sendToParent: canSendToParent && values.delivery === "parent" })
  );
  const sendToParent = hasGifts && canSendToParent && form.values.delivery === "parent";
  const [placing, setPlacing] = useState(false);
  usePageTitle("pages.checkout");

  // logged in: pre-fill contact details and the default address (never over what was typed).
  // fillEmpty uses a state updater, so the effects only need to re-run when the data arrives.
  useEffect(() => {
    if (user) form.fillEmpty({ name: user.name, phone: user.phone, email: user.email });
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const defaultAddress = savedAddresses.data?.[0];
    if (defaultAddress) form.fillEmpty(addressToValues(defaultAddress));
  }, [savedAddresses.data]); // eslint-disable-line react-hooks/exhaustive-deps

  // to the list's address: only its governorate is known here, and that is all the fee needs
  const governorateKey = sendToParent ? giftList.data?.deliveryGovernorate : form.values.governorate;
  const governorate = governorates.data?.find((entry) => entry.key === governorateKey);
  const shippingFee = governorate?.fee;
  const deliveryHint = governorate
    ? t("checkout.deliveryDays", { range: formatRange(governorate.days[0], governorate.days[1]) })
    : null;

  // after "place order" the basket empties before the next page shows: keep a calm screen meanwhile
  if (!ready || placing) {
    return (
      <main className="inner-page" role="status">
        <DuduMessage text={t(placing ? "checkout.placing" : "common.loading")} balloon="blue" compact />
      </main>
    );
  }

  if (!items.length) {
    return (
      <CheckoutMessage title={t("cart.emptyTitle")} text={t("cart.emptyText")}>
        <Link to="/shop" className="button button-primary">{t("nav.shopAll")}</Link>
      </CheckoutMessage>
    );
  }

  if (missingSizes > 0) {
    return (
      <CheckoutMessage title={t("checkout.sizesFirstTitle")} text={t("cart.missingSizesCount", { count: tn("plural.pieces", missingSizes) })}>
        <Link to="/cart" className="button button-primary">{t("cart.viewCart")}</Link>
      </CheckoutMessage>
    );
  }

  // the colour chosen on the product page, or the only one the piece comes in
  const orderColor = (product, key) => {
    const color = product.colors.find((entry) => entry.key === key) ?? (product.colors.length === 1 ? product.colors[0] : null);
    return color ? { key: color.key, name: color.name } : null;
  };

  // No await before openWhatsapp(): phones only let a page open WhatsApp straight from the tap itself.
  const placeOrder = (values) => {
    const order = prepareOrder({
      userId: user?.id ?? null,
      customer: {
        name: values.name.trim(),
        phone: normalizeEgyptianPhone(values.phone),
        email: values.email.trim() || null,
        giverName: hasGifts ? values.giverName.trim() : null,
      },
      // to the list's address: the shop looks it up from the list (the giver never sees it)
      address: sendToParent ? null : cleanAddress(values),
      deliverTo: sendToParent ? { type: "gift-list", listId: singleListId } : { type: "address" },
      // where it goes (also for the list's address, whose governorate is known): fee + the home "order balloon"
      shippingGovernorate: governorate?.key ?? null,
      payment: values.payment,
      notes: values.notes.trim() || null,
      items: items.map(({ product, size, color, quantity, gift }) => ({
        productId: product.id,
        sku: product.sku ?? product.id,
        slug: product.slug,
        name: product.name,
        image: product.images[0],
        size,
        color: orderColor(product, color),
        quantity,
        price: product.price, // unit price
        gift: gift ? { listId: gift.listId, itemId: gift.itemId, babyName: gift.babyName, parentName: gift.parentName } : null,
      })),
      subtotal,
      // the list's address: the fee is confirmed with the sales rep
      shippingFee: shippingFee ?? null,
      total: shippingFee == null ? null : subtotal + shippingFee,
    });
    const message = buildOrderMessage(order, { sizes: sizes.data ?? [], governorates: governorates.data ?? [] });
    const link = whatsappLink(message); // null while the shop's number isn't set: the order is just saved

    // saved first (localStorage is written before createOrder returns), then WhatsApp, then the basket is emptied
    const saving = createOrder({ ...order, whatsappMessage: link ? message : null });
    if (link) openWhatsapp(link);
    setPlacing(true);
    saving.then((saved) => {
      clearCart();
      navigate(`/order/success?order=${encodeURIComponent(saved.id)}`, { replace: true });
    });
  };

  const unpriced = subtotal == null;

  return (
    <main className="inner-page">
      <div className="page-container checkout-page">
        <h1 className="checkout-title">{t("pages.checkout.title")}</h1>
        <CheckoutSteps errors={form.errors} />

        <div className="checkout-layout">
          <form className="checkout-form" onSubmit={form.handleSubmit(placeOrder)} noValidate>
            <fieldset className="checkout-section">
              <legend className="checkout-section-title">{t("checkout.contactTitle")}</legend>
              <FormField label={t("checkout.name")} name="name" error={form.error("name")}>
                <input {...form.field("name")} type="text" autoComplete="name" maxLength={80} />
              </FormField>
              <FormField label={t("checkout.phone")} name="phone" error={form.error("phone")} hint={t("checkout.phoneHint")}>
                <input {...form.field("phone")} type="tel" inputMode="tel" autoComplete="tel" dir="ltr" placeholder="01XXXXXXXXX" maxLength={20} />
              </FormField>
              <FormField label={t("checkout.email")} name="email" error={form.error("email")} optional>
                <input {...form.field("email")} type="email" autoComplete="email" dir="ltr" maxLength={120} />
              </FormField>
              {hasGifts && (
                <FormField label={t("giftList.checkout.giverName")} name="giverName" error={form.error("giverName")} hint={t("giftList.checkout.giverHint")}>
                  <input {...form.field("giverName")} type="text" maxLength={40} />
                </FormField>
              )}
            </fieldset>

            <fieldset className="checkout-section">
              <legend className="checkout-section-title">{t("checkout.addressTitle")}</legend>
              {hasGifts && canSendToParent && (
                <div className="checkout-gift-delivery" role="radiogroup" aria-label={t("giftList.checkout.deliveryTitle")}>
                  {["parent", "mine"].map((choice) => (
                    <label key={choice} className="checkout-gift-delivery-option">
                      <input
                        type="radio"
                        name="delivery"
                        value={choice}
                        checked={form.values.delivery === choice}
                        onChange={() => form.setValue("delivery", choice)}
                      />
                      <span>{choice === "parent" ? t("giftList.checkout.toParent") : t("giftList.checkout.toMe")}</span>
                    </label>
                  ))}
                </div>
              )}
              {sendToParent ? (
                <p className="checkout-note">
                  {governorate
                    ? t("giftList.checkout.toParentNoteArea", { list: giftListTitle(giftList.data, t), governorate: localize(governorate.name) })
                    : t("giftList.checkout.toParentNote", { list: giftListTitle(giftList.data, t) })}
                </p>
              ) : (
                <>
                  {savedAddresses.data?.length > 0 && (
                    <SavedAddressPicker addresses={savedAddresses.data} onChoose={(address) => form.assign(addressToValues(address))} />
                  )}
                  <AddressFields form={form} />
                </>
              )}
            </fieldset>

            <fieldset className="checkout-section">
              <legend className="checkout-section-title">{t("checkout.paymentTitle")}</legend>
              <PaymentOptions value={form.values.payment} onChange={(key) => form.setValue("payment", key)} />
              <FormField label={t("checkout.notes")} name="notes" hint={t("checkout.notesHint")} optional>
                <textarea {...form.field("notes")} rows={3} maxLength={300} />
              </FormField>
              <p className="checkout-note">{t("checkout.paymentUiOnly")}</p>
            </fieldset>

            {unpriced && <p className="checkout-warning" role="status">{t("cart.unpricedNote")}</p>}
            <button type="submit" className="button button-primary checkout-submit" disabled={unpriced}>
              {t("checkout.placeOrder")}
            </button>
            {shopWhatsapp && <p className="checkout-submit-hint">{t("checkout.placeOrderHint")}</p>}
            <LegalConsent context="checkout" />
          </form>

          <CheckoutSummary
            items={items}
            subtotal={subtotal}
            shippingFee={shippingFee}
            shippingHint={t(sendToParent ? "giftList.checkout.shippingLater" : "checkout.chooseGovernorateForShipping")}
            deliveryHint={deliveryHint}
          />
        </div>
      </div>
    </main>
  );
}
