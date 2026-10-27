import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext.jsx";
import { useCart } from "@/context/CartContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { getGovernorates } from "@/services/shipping.js";
import { createOrder } from "@/services/orders.js";
import { getAddresses } from "@/services/addresses.js";
import useAsync from "@/hooks/useAsync.js";
import useForm from "@/hooks/useForm.js";
import usePageTitle from "@/hooks/usePageTitle.js";
import { normalizeEgyptianPhone } from "@/utils/validation.js";
import DuduMessage from "@/components/DuduMessage/DuduMessage.jsx";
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
  const { t, formatNumber } = useLanguage();
  const navigate = useNavigate();
  const governorates = useAsync(getGovernorates);
  const savedAddresses = useAsync(() => (user ? getAddresses(user.id) : Promise.resolve([])), [user?.id]);
  const form = useForm(INITIAL_VALUES, validateCheckout);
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

  const governorate = governorates.data?.find((entry) => entry.key === form.values.governorate);
  const shippingFee = governorate?.fee;
  const deliveryHint = governorate
    ? t("checkout.deliveryDays", { from: formatNumber(governorate.days[0]), to: formatNumber(governorate.days[1]) })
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
      <CheckoutMessage title={t("checkout.sizesFirstTitle")} text={t("cart.missingSizesCount", { count: formatNumber(missingSizes) })}>
        <Link to="/cart" className="button button-primary">{t("cart.viewCart")}</Link>
      </CheckoutMessage>
    );
  }

  const placeOrder = async (values) => {
    setPlacing(true);
    const order = await createOrder({
      userId: user?.id ?? null,
      customer: { name: values.name.trim(), phone: normalizeEgyptianPhone(values.phone), email: values.email.trim() || null },
      address: cleanAddress(values),
      payment: values.payment,
      items: items.map(({ product, size, quantity }) => ({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: product.images[0],
        size,
        quantity,
        price: product.price,
      })),
      subtotal,
      shippingFee,
      total: subtotal + shippingFee,
    });
    clearCart();
    navigate(`/order/success?order=${order.id}`, { replace: true });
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
            </fieldset>

            <fieldset className="checkout-section">
              <legend className="checkout-section-title">{t("checkout.addressTitle")}</legend>
              {savedAddresses.data?.length > 0 && (
                <SavedAddressPicker addresses={savedAddresses.data} onChoose={(address) => form.assign(addressToValues(address))} />
              )}
              <AddressFields form={form} />
            </fieldset>

            <fieldset className="checkout-section">
              <legend className="checkout-section-title">{t("checkout.paymentTitle")}</legend>
              <PaymentOptions value={form.values.payment} onChange={(key) => form.setValue("payment", key)} />
              <p className="checkout-note">{t("checkout.paymentUiOnly")}</p>
            </fieldset>

            {unpriced && <p className="checkout-warning" role="status">{t("cart.unpricedNote")}</p>}
            <button type="submit" className="button button-primary checkout-submit" disabled={unpriced}>
              {t("checkout.placeOrder")}
            </button>
          </form>

          <CheckoutSummary
            items={items}
            subtotal={subtotal}
            shippingFee={shippingFee}
            shippingHint={t("checkout.chooseGovernorateForShipping")}
            deliveryHint={deliveryHint}
          />
        </div>
      </div>
    </main>
  );
}
