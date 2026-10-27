import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { getGovernorates } from "@/services/shipping.js";
import useAsync from "@/hooks/useAsync.js";
import { addressLine } from "@/components/AddressFields/addressForm.js";

/** Logged-in customers can fill the address from one of their saved addresses (default first) */
export default function SavedAddressPicker({ addresses, onChoose }) {
  const { t, localize } = useLanguage();
  const governorates = useAsync(getGovernorates);
  const [chosen, setChosen] = useState(addresses[0]?.id ?? "");
  const governorateName = (key) => localize(governorates.data?.find((entry) => entry.key === key)?.name);

  const handleChange = (event) => {
    setChosen(event.target.value);
    const address = addresses.find((entry) => entry.id === event.target.value);
    if (address) onChoose(address);
  };

  return (
    <label className="saved-address-picker">
      <span className="saved-address-picker-label">{t("addresses.useSaved")}</span>
      <select value={chosen} onChange={handleChange}>
        {addresses.map((address) => (
          <option key={address.id} value={address.id}>
            {address.label ? `${address.label} — ` : ""}
            {addressLine(address, governorateName(address.governorate), t)}
          </option>
        ))}
      </select>
    </label>
  );
}
