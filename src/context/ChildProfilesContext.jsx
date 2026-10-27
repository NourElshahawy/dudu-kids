import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  createChildProfile,
  listChildProfiles,
  removeAllChildProfiles,
  removeChildProfile,
  updateChildProfile,
} from "@/services/childProfiles.js";
import { getSizes } from "@/services/catalog.js";
import useAsync from "@/hooks/useAsync.js";
import { childrenBySize } from "@/utils/growth.js";
import { useLanguage } from "@/context/LanguageContext.jsx";

const ChildProfilesContext = createContext(null);

/** The children added in "دودو بيكبر معاك" — read by the product page, quick add and the outfit card too */
export function ChildProfilesProvider({ children }) {
  const [profiles, setProfiles] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    listChildProfiles().then((list) => {
      if (!active) return;
      setProfiles(list);
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const create = useCallback(async (input) => {
    const profile = await createChildProfile(input);
    setProfiles((current) => [...current, profile]);
    return profile;
  }, []);

  const update = useCallback(async (id, changes) => {
    const profile = await updateChildProfile(id, changes);
    if (profile) setProfiles((current) => current.map((entry) => (entry.id === id ? profile : entry)));
    return profile;
  }, []);

  const remove = useCallback(async (id) => {
    await removeChildProfile(id);
    setProfiles((current) => current.filter((entry) => entry.id !== id));
  }, []);

  const removeAll = useCallback(async () => {
    await removeAllChildProfiles();
    setProfiles([]);
  }, []);

  const value = useMemo(() => ({ profiles, ready, create, update, remove, removeAll }), [profiles, ready, create, update, remove, removeAll]);

  return <ChildProfilesContext.Provider value={value}>{children}</ChildProfilesContext.Provider>;
}

export const useChildProfiles = () => useContext(ChildProfilesContext);

/** "يوسف", or "البيبي" when no name was given */
export function useChildName() {
  const { t } = useLanguage();
  return useCallback((profile) => profile?.name || t("grow.babyFallback"), [t]);
}

/**
 * Size key → children wearing it now (empty Map when there are no profiles).
 * const bySize = useChildSizeMap(); bySize.get("12-18m") → [profile, ...]
 */
export function useChildSizeMap() {
  const { profiles } = useChildProfiles();
  const sizes = useAsync(getSizes);
  return useMemo(() => (sizes.data && profiles.length ? childrenBySize(sizes.data, profiles) : new Map()), [sizes.data, profiles]);
}

/** The first size of this product (in stock) that one of the children wears now, or null */
export function childSizeFor(product, bySize) {
  return product.sizes.find((size) => bySize.has(size) && (product.stock[size] ?? 0) > 0) ?? null;
}

/** "مقاس يوسف" / "مقاس يوسف وليلى" for a size worn by these children */
export function useChildSizeLabel() {
  const { t, lang } = useLanguage();
  const childName = useChildName();
  return useCallback(
    (profiles) => {
      const names = new Intl.ListFormat(lang, { style: "long", type: "conjunction" }).format(profiles.map(childName));
      return t("grow.sizeOf", { names });
    },
    [t, lang, childName]
  );
}
