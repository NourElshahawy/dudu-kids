import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { getGiftList, removeGiftList, subscribeToGiftList, updateGiftList } from "@/services/giftLists.js";
import { getProductsByIds } from "@/services/products.js";
import { getSizes } from "@/services/catalog.js";
import useAsync from "@/hooks/useAsync.js";
import useForm from "@/hooks/useForm.js";
import usePageTitle from "@/hooks/usePageTitle.js";
import { giftListTitle, remainingOf } from "@/utils/giftList.js";
import AsyncContent from "@/components/AsyncContent/AsyncContent.jsx";
import DuduMessage from "@/components/DuduMessage/DuduMessage.jsx";
import Modal from "@/components/Modal/Modal.jsx";
import GiftListHeader from "./GiftListHeader.jsx";
import GiftListDetailsFields from "./GiftListDetailsFields.jsx";
import GiftItemsEditor from "./GiftItemsEditor.jsx";
import GiftPicker from "./GiftPicker.jsx";
import GuestGiftItem from "./GuestGiftItem.jsx";
import OwnerGiftItem from "./OwnerGiftItem.jsx";
import ShareBar from "./ShareBar.jsx";
import { addGiftItem, detailsFromValues, itemsForSave, validateDetails, valuesFromList } from "./giftListForm.js";
import "./GiftListPage.css";

/** items of the list joined with their products (items whose product no longer exists are skipped) */
function useListProducts(list) {
  const ids = list ? [...new Set(list.items.map((item) => item.productId))] : [];
  const products = useAsync(() => getProductsByIds(ids), [ids.join(",")]);
  const byId = new Map((products.data ?? []).map((product) => [product.id, product]));
  return { ready: Boolean(products.data), byId };
}

function useSizeLabel() {
  const { localize } = useLanguage();
  const sizes = useAsync(getSizes);
  return (key) => localize(sizes.data?.find((entry) => entry.key === key)?.label) || key;
}

// ---------------- owner ----------------

function EditDetailsModal({ list, open, onClose }) {
  const { t } = useLanguage();
  const form = useForm(valuesFromList(list), validateDetails);
  const [saving, setSaving] = useState(false);

  // a fresh form every time it opens
  const [lastOpen, setLastOpen] = useState(open);
  if (open !== lastOpen) {
    setLastOpen(open);
    if (open) form.reset(valuesFromList(list));
  }

  const save = async (values) => {
    setSaving(true);
    await updateGiftList(list.id, detailsFromValues(values));
    setSaving(false);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={t("giftList.owner.editDetails")}>
      <form className="gift-list-modal-form" onSubmit={form.handleSubmit(save)} noValidate>
        <GiftListDetailsFields form={form} />
        <button type="submit" className="button button-primary" disabled={saving}>{t("giftList.owner.save")}</button>
      </form>
    </Modal>
  );
}

function OwnerView({ list, products, sizeLabel, justCreated }) {
  const { t, formatNumber } = useLanguage();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState([]);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const items = list.items.filter((item) => products.byId.has(item.productId));
  const total = items.reduce((sum, item) => sum + item.quantity, 0);
  const taken = items.reduce((sum, item) => sum + item.reservedQuantity, 0);

  const startEditing = () => {
    setDraft(items.map((item) => ({ ...item, product: products.byId.get(item.productId) })));
    setEditing(true);
  };

  const saveItems = async () => {
    setSaving(true);
    await updateGiftList(list.id, { items: itemsForSave(draft) });
    setSaving(false);
    setEditing(false);
  };

  const remove = async () => {
    await removeGiftList(list.id);
    navigate("/gift-list/new", { replace: true });
  };

  return (
    <>
      {justCreated && (
        <p className="gift-list-created" role="status">{t("giftList.owner.created")}</p>
      )}

      <ShareBar list={list} />

      <section className="gift-list-section" aria-labelledby="owner-items-title">
        <div className="gift-list-section-heading">
          <h2 id="owner-items-title" className="gift-list-section-title">
            {t("giftList.owner.itemsTitle")}{" "}
            <span className="gift-list-section-count">
              {t("giftList.mine.progress", { taken: formatNumber(taken), total: formatNumber(total) })}
            </span>
          </h2>
          {!editing && (
            <button type="button" className="gift-list-text-button" onClick={startEditing}>{t("giftList.owner.editItems")}</button>
          )}
        </div>

        {editing ? (
          <div className="gift-list-editing">
            <GiftItemsEditor
              items={draft}
              onQuantity={(id, quantity) => setDraft((current) => current.map((item) => (item.id === id ? { ...item, quantity } : item)))}
              onRemove={(id) => setDraft((current) => current.filter((item) => item.id !== id))}
            />
            <div className="gift-list-editing-actions">
              <button type="button" className="button button-secondary" onClick={() => setEditing(false)}>{t("giftList.owner.cancel")}</button>
              <button type="button" className="button button-primary" onClick={saveItems} disabled={!draft.length || saving}>
                {t("giftList.owner.save")}
              </button>
            </div>
            <h3 className="gift-list-subtitle">{t("giftList.owner.addMore")}</h3>
            <GiftPicker chosen={draft} onAdd={(gift) => setDraft((current) => addGiftItem(current, gift))} />
          </div>
        ) : (
          <ul className="gift-list-items">
            {items.map((item) => (
              <OwnerGiftItem key={item.id} item={item} product={products.byId.get(item.productId)} sizeLabel={sizeLabel} />
            ))}
          </ul>
        )}
      </section>

      <div className="gift-list-owner-actions">
        <Link to={`/gift-list/${list.id}?view=guest`} className="button button-secondary">{t("giftList.owner.previewGuest")}</Link>
        <button type="button" className="button button-secondary" onClick={() => setDetailsOpen(true)}>{t("giftList.owner.editDetails")}</button>
        <button type="button" className="gift-list-delete" onClick={() => setDeleteOpen(true)}>{t("giftList.owner.delete")}</button>
      </div>

      {import.meta.env.DEV && <p className="gift-list-dev-note">{t("giftList.devNote")}</p>}

      <EditDetailsModal list={list} open={detailsOpen} onClose={() => setDetailsOpen(false)} />
      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title={t("giftList.owner.deleteTitle")}>
        <p>{t("giftList.owner.deleteText")}</p>
        <div className="gift-list-modal-actions">
          <button type="button" className="button button-secondary" onClick={() => setDeleteOpen(false)}>{t("giftList.owner.deleteNo")}</button>
          <button type="button" className="button gift-list-delete-confirm" onClick={remove}>{t("giftList.owner.deleteYes")}</button>
        </div>
      </Modal>
    </>
  );
}

// ---------------- family ----------------

function GuestView({ list, products, sizeLabel, preview }) {
  const { t } = useLanguage();
  const [filter, setFilter] = useState("all");

  const items = list.items
    .filter((item) => products.byId.has(item.productId))
    .filter((item) => filter === "all" || remainingOf(item) > 0)
    // bought gifts go to the bottom
    .sort((a, b) => Number(remainingOf(a) === 0) - Number(remainingOf(b) === 0));

  return (
    <>
      {preview && (
        <p className="gift-list-preview-note">
          {t("giftList.guest.previewNote")} <Link to={`/gift-list/${list.id}`}>{t("giftList.guest.backToOwner")}</Link>
        </p>
      )}

      <section className="gift-list-section" aria-labelledby="guest-items-title">
        <div className="gift-list-section-heading">
          <h2 id="guest-items-title" className="gift-list-section-title">{t("giftList.guest.itemsTitle")}</h2>
          <div className="gift-list-filter" role="group" aria-label={t("giftList.guest.filterLabel")}>
            {["all", "available"].map((key) => (
              <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>
                {t(`giftList.guest.filter.${key}`)}
              </button>
            ))}
          </div>
        </div>
        <p className="gift-list-hint">{t("giftList.guest.hint")}</p>

        {items.length ? (
          <ul className="gift-list-items">
            {items.map((item) => (
              <GuestGiftItem key={item.id} list={list} item={item} product={products.byId.get(item.productId)} sizeLabel={sizeLabel} />
            ))}
          </ul>
        ) : (
          <DuduMessage title={t("giftList.guest.allTakenTitle")} text={t("giftList.guest.allTakenText")} balloon="mint" compact />
        )}
      </section>
    </>
  );
}

// ---------------- page ----------------

function GiftListContent({ list, previewAsGuest, justCreated }) {
  const { t } = useLanguage();
  const products = useListProducts(list);
  const sizeLabel = useSizeLabel();
  usePageTitle("pages.giftList", { title: giftListTitle(list, t) });

  const asOwner = list.isOwner && !previewAsGuest;

  return (
    <>
      <GiftListHeader list={list} />
      <AsyncContent state={{ data: products.ready ? list : undefined, loading: !products.ready, error: null }}>
        {() =>
          asOwner ? (
            <OwnerView list={list} products={products} sizeLabel={sizeLabel} justCreated={justCreated} />
          ) : (
            <GuestView list={list} products={products} sizeLabel={sizeLabel} preview={list.isOwner} />
          )
        }
      </AsyncContent>
    </>
  );
}

export default function GiftListPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const snapshot = searchParams.get("d");
  const previewAsGuest = searchParams.get("view") === "guest";

  // re-read when the list changes (a gift reserved, the owner edited it — also in another tab)
  const [version, setVersion] = useState(0);
  useEffect(() => subscribeToGiftList(id, () => setVersion((count) => count + 1)), [id]);
  const list = useAsync(() => getGiftList(id, { snapshot }), [id, snapshot, version]);

  return (
    <main className="inner-page">
      <div className="page-container gift-list-page">
        <AsyncContent
          state={list}
          isEmpty={(data) => !data}
          empty={<GiftListNotFound />}
        >
          {(data) => <GiftListContent list={data} previewAsGuest={previewAsGuest} justCreated={Boolean(location.state?.created)} />}
        </AsyncContent>
      </div>
    </main>
  );
}

function GiftListNotFound() {
  const { t } = useLanguage();
  usePageTitle("pages.giftList");
  return (
    <DuduMessage title={t("giftList.notFoundTitle")} text={t("giftList.notFoundText")} balloon="peach" headingLevel={1}>
      <Link to="/gift-list/new" className="button button-primary">{t("giftList.mine.create")}</Link>
      <Link to="/" className="button button-secondary">{t("common.backHome")}</Link>
    </DuduMessage>
  );
}
