import { useState } from "react";
import { useAuth } from "@/context/AuthContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { deleteAddress, getAddresses, saveAddress, setDefaultAddress } from "@/services/addresses.js";
import { getGovernorates } from "@/services/shipping.js";
import useAsync from "@/hooks/useAsync.js";
import useForm from "@/hooks/useForm.js";
import usePageTitle from "@/hooks/usePageTitle.js";
import AccountLayout from "@/components/AccountLayout/AccountLayout.jsx";
import AddressFields from "@/components/AddressFields/AddressFields.jsx";
import { addressLine, addressToValues, cleanAddress, EMPTY_ADDRESS, validateAddress } from "@/components/AddressFields/addressForm.js";
import AsyncContent from "@/components/AsyncContent/AsyncContent.jsx";
import DuduMessage from "@/components/DuduMessage/DuduMessage.jsx";
import FormField from "@/components/FormField/FormField.jsx";
import Modal from "@/components/Modal/Modal.jsx";
import "./AddressesPage.css";

const EMPTY_FORM = { label: "", ...EMPTY_ADDRESS, isDefault: false };

function AddressCard({ address, governorateName, onEdit, onDelete, onMakeDefault }) {
  const { t } = useLanguage();
  const [confirming, setConfirming] = useState(false);

  return (
    <li className={`address-card ${address.isDefault ? "address-card-default" : ""}`}>
      <div className="address-card-heading">
        <h2 className="address-card-label">{address.label || t("addresses.untitled")}</h2>
        {address.isDefault && <span className="address-card-badge">{t("addresses.default")}</span>}
      </div>
      <p className="address-card-line">{addressLine(address, governorateName(address.governorate), t)}</p>
      {address.landmark && <p className="address-card-landmark">📍 {address.landmark}</p>}

      <div className="address-card-actions">
        {confirming ? (
          <>
            <span className="address-card-confirm">{t("addresses.deleteConfirm")}</span>
            <button type="button" className="address-card-action address-card-danger" onClick={onDelete}>{t("addresses.deleteYes")}</button>
            <button type="button" className="address-card-action" onClick={() => setConfirming(false)}>{t("cart.clearNo")}</button>
          </>
        ) : (
          <>
            <button type="button" className="address-card-action" onClick={onEdit}>{t("addresses.edit")}</button>
            {!address.isDefault && (
              <button type="button" className="address-card-action" onClick={onMakeDefault}>{t("addresses.makeDefault")}</button>
            )}
            <button type="button" className="address-card-action" onClick={() => setConfirming(true)}>{t("addresses.delete")}</button>
          </>
        )}
      </div>
    </li>
  );
}

export default function AddressesPage() {
  const { user } = useAuth();
  const { t, localize } = useLanguage();
  const addresses = useAsync(() => getAddresses(user.id), [user.id]);
  const governorates = useAsync(getGovernorates);
  const form = useForm(EMPTY_FORM, validateAddress);
  const [editing, setEditing] = useState(null); // null | "new" | address
  usePageTitle("pages.addresses");

  const governorateName = (key) => localize(governorates.data?.find((entry) => entry.key === key)?.name);

  const openForm = (address) => {
    form.reset(address ? { ...addressToValues(address), label: address.label ?? "", isDefault: address.isDefault } : { ...EMPTY_FORM, isDefault: !addresses.data?.length });
    setEditing(address ?? "new");
  };

  const save = async (values) => {
    await saveAddress(user.id, {
      ...(editing !== "new" && { id: editing.id }),
      label: values.label.trim() || null,
      ...cleanAddress(values),
      isDefault: values.isDefault,
    });
    setEditing(null);
    addresses.reload();
  };

  const run = (action) => async () => {
    await action();
    addresses.reload();
  };

  return (
    <AccountLayout title={t("pages.addresses.title")}>
      <button type="button" className="button button-primary addresses-add" onClick={() => openForm(null)}>
        + {t("addresses.add")}
      </button>

      <AsyncContent
        state={addresses}
        isEmpty={(list) => !list.length}
        empty={<DuduMessage title={t("addresses.emptyTitle")} text={t("addresses.emptyText")} balloon="mint" />}
      >
        {(list) => (
          <ul className="addresses-list">
            {list.map((address) => (
              <AddressCard
                key={address.id}
                address={address}
                governorateName={governorateName}
                onEdit={() => openForm(address)}
                onDelete={run(() => deleteAddress(user.id, address.id))}
                onMakeDefault={run(() => setDefaultAddress(user.id, address.id))}
              />
            ))}
          </ul>
        )}
      </AsyncContent>

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={t(editing === "new" ? "addresses.add" : "addresses.edit")}>
        <form className="address-form" onSubmit={form.handleSubmit(save)} noValidate>
          <FormField label={t("addresses.label")} name="label" optional hint={t("addresses.labelHint")}>
            <input {...form.field("label")} type="text" maxLength={30} />
          </FormField>
          <AddressFields form={form} />
          <label className="address-form-default">
            <input type="checkbox" checked={form.values.isDefault} onChange={(event) => form.setValue("isDefault", event.target.checked)} />
            {t("addresses.setAsDefault")}
          </label>
          <button type="submit" className="button button-primary">{t("addresses.save")}</button>
        </form>
      </Modal>
    </AccountLayout>
  );
}
