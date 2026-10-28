import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { useCart } from "@/context/CartContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { getProducts, getProductsByIds } from "@/services/products.js";
import { loadOutfitIds, saveOutfitIds } from "@/services/dressDudu.js";
import useAsync from "@/hooks/useAsync.js";
import usePageTitle from "@/hooks/usePageTitle.js";
import ReducedMotion from "@/components/ReducedMotion/ReducedMotion.jsx";
import { smallImage } from "@/utils/image.js";
import DressableDudu from "./DressableDudu.jsx";
import OutfitCard from "./OutfitCard.jsx";
import ProductTray from "./ProductTray.jsx";
import useTrayDrag from "./useTrayDrag.js";
import { dress, EMPTY_OUTFIT, SLOTS, toIds, undress, wornPieces } from "./outfit.js";
import "./DressDuduPage.css";

// DEV ONLY: the anchor editor (/dress-dudu?edit=1). In the production build this is `null`
// and the editor's code is not included at all.
const AnchorEditor = import.meta.env.DEV ? lazy(() => import("./AnchorEditor.jsx")) : null;

const HAPPY_MS = 900;
const BUY_STEP_MS = 320; // pieces fall into the basket one after another

export default function DressDuduPage() {
  const { t, localize } = useLanguage();
  const { addToCart } = useCart();
  const [searchParams] = useSearchParams();
  const editing = Boolean(AnchorEditor) && searchParams.get("edit") === "1";
  usePageTitle("pages.dressDudu");

  const [filter, setFilter] = useState("all");
  const [outfit, setOutfit] = useState(EMPTY_OUTFIT);
  const [restored, setRestored] = useState(false);
  const [launch, setLaunch] = useState(null);
  const [happy, setHappy] = useState(false);
  const [happyKey, setHappyKey] = useState(0);
  const [cardOpen, setCardOpen] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [overrides, setOverrides] = useState({}); // editor: productId → anchor

  const canvasRef = useRef(null);
  const ghostRef = useRef(null);
  const pieceElements = useRef({});
  const happyTimer = useRef(null);

  const products = useAsync(
    () => getProducts({ category: filter === "all" ? undefined : filter }).then((list) => list.filter((product) => product.dressAnchor)),
    [filter]
  );
  const anchorOf = useCallback((product) => overrides[product.id] ?? product.dressAnchor, [overrides]);
  const pieces = wornPieces(outfit);

  // ---- keep the outfit across reloads; ?wear=<product id> (from a product page) puts that piece on too ----
  const wearId = searchParams.get("wear");
  useEffect(() => {
    let active = true;
    (async () => {
      const ids = await loadOutfitIds();
      const found = await getProductsByIds([...SLOTS.map((slot) => ids[slot]).filter(Boolean), ...(wearId ? [wearId] : [])]);
      if (!active) return;
      // the worn piece comes last, so it replaces whatever was in its slot
      setOutfit(found.filter((product) => product.dressAnchor).reduce(dress, EMPTY_OUTFIT));
      setRestored(true);
    })();
    return () => {
      active = false;
      clearTimeout(happyTimer.current);
    };
  }, [wearId]);

  useEffect(() => {
    if (restored) saveOutfitIds(toIds(outfit));
  }, [outfit, restored]);

  // ---- dressing ----
  /** where the piece starts its spring: from the dragged ghost or the tapped thumbnail */
  const launchFrom = (product, rect) => {
    const canvas = canvasRef.current?.getBoundingClientRect();
    if (!canvas || !rect) return null;
    const anchor = anchorOf(product);
    const pieceWidth = (canvas.width * anchor.width) / 100;
    return {
      productId: product.id,
      dx: rect.left + rect.width / 2 - (canvas.left + (canvas.width * anchor.x) / 100),
      dy: rect.top + rect.height / 2 - (canvas.top + (canvas.height * anchor.y) / 100),
      scale: pieceWidth ? rect.width / pieceWidth : 1,
    };
  };

  const cheer = () => {
    setHappyKey((key) => key + 1);
    setHappy(true);
    clearTimeout(happyTimer.current);
    happyTimer.current = setTimeout(() => setHappy(false), HAPPY_MS);
  };

  const putOn = (product, sourceRect) => {
    setLaunch(launchFrom(product, sourceRect));
    setOutfit((current) => dress(current, product));
    cheer();
    setAnnouncement(t("dressDudu.putOn", { name: localize(product.name) }));
  };

  const takeOff = (slot) => {
    const product = outfit[slot];
    setOutfit((current) => undress(current, slot));
    if (product) setAnnouncement(t("dressDudu.tookOff", { name: localize(product.name) }));
  };

  const handleDrop = useCallback((product, ghostRect) => putOn(product, ghostRect), [anchorOf]); // eslint-disable-line react-hooks/exhaustive-deps
  const { x, y, drag, onPointerDown, consumeDrag } = useTrayDrag({ dropZoneRef: canvasRef, ghostRef, onDrop: handleDrop });

  // tap / Enter / Space on a thumbnail: put it on, or take it off if Dudu already wears it
  const handleChoose = (product, button) => {
    if (consumeDrag()) return;
    const slot = SLOTS.find((key) => outfit[key]?.id === product.id);
    if (slot) takeOff(slot);
    else putOn(product, button.querySelector("img")?.getBoundingClientRect());
  };

  const resetOutfit = () => {
    setOutfit(EMPTY_OUTFIT);
    setAnnouncement(t("dressDudu.undressedAll"));
  };

  // ---- buying the outfit ----
  const buyOutfit = (lines) => {
    setCardOpen(false);
    // after the card has closed, every piece jumps from Dudu into the basket
    lines.forEach(({ product, size }, index) => {
      setTimeout(() => addToCart(product, pieceElements.current[product.id], { size }), 350 + index * BUY_STEP_MS);
    });
    setAnnouncement(t("dressDudu.addedToCart"));
  };

  const registerPiece = useCallback((id, element) => {
    if (element) pieceElements.current[id] = element;
    else delete pieceElements.current[id];
  }, []);

  const duduLabel = pieces.length
    ? t("dressDudu.duduWearingNamed", { names: pieces.map((product) => localize(product.name)).join("، ") })
    : t("dressDudu.duduNothing");

  return (
    <ReducedMotion>
      <main className="inner-page dress-page">
        <div className="dress-game">
          <section className="dress-stage" data-dragging={drag ? "" : undefined} data-drop-ready={drag?.over ? "" : undefined}>
            <div className="dress-stage-sky" aria-hidden="true">
              <img src="/sky/cloud-medium-1.webp" alt="" className="dress-cloud dress-cloud-1" />
              <img src="/sky/cloud-small-2.webp" alt="" className="dress-cloud dress-cloud-2" />
              <img src="/sky/star-3.webp" alt="" className="dress-star dress-star-1" />
              <img src="/sky/sparkle-2.webp" alt="" className="dress-star dress-star-2" />
              <img src="/sky/heart-1.webp" alt="" className="dress-star dress-star-3" />
            </div>

            <div className="dress-heading">
              <h1 className="dress-title">{t("pages.dressDudu.title")}</h1>
              <p className="dress-hint">{t("dressDudu.hint")}</p>
            </div>

            <div className="dress-dudu-area">
              <div className="dress-dudu-glow" aria-hidden="true" />
              <DressableDudu
                ref={canvasRef}
                className="dress-dudu"
                outfit={outfit}
                anchorOf={anchorOf}
                launch={launch}
                happy={happy}
                happyKey={happyKey}
                registerPiece={registerPiece}
                label={duduLabel}
              >
                {editing && (
                  <Suspense fallback={null}>
                    <AnchorEditor
                      pieces={pieces}
                      anchorOf={anchorOf}
                      canvasRef={canvasRef}
                      panelTarget={document.body}
                      onChange={(id, anchor) => setOverrides((current) => ({ ...current, [id]: anchor }))}
                    />
                  </Suspense>
                )}
              </DressableDudu>
            </div>

            {pieces.length > 0 && (
              <ul className="dress-worn" aria-label={t("dressDudu.wearing")}>
                {SLOTS.filter((slot) => outfit[slot]).map((slot) => {
                  const product = outfit[slot];
                  return (
                    <li key={product.id}>
                      <button
                        type="button"
                        className="dress-worn-item"
                        onClick={() => takeOff(slot)}
                        aria-label={t("dressDudu.takeOffNamed", { name: localize(product.name) })}
                      >
                        <img src={smallImage(product.images[0])} alt="" />
                        <span className="dress-worn-remove" aria-hidden="true">×</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="dress-panel" aria-label={t("dressDudu.clothes")}>
            <div className="dress-actions">
              <button type="button" className="button button-secondary dress-reset" onClick={resetOutfit} disabled={!pieces.length}>
                {t("dressDudu.reset")}
              </button>
              <button type="button" className="button button-primary dress-done" onClick={() => setCardOpen(true)} disabled={!pieces.length}>
                {t("dressDudu.done")}
              </button>
            </div>

            <ProductTray
              products={products.data ?? []}
              filter={filter}
              onFilter={setFilter}
              wornIds={pieces.map((product) => product.id)}
              draggingId={drag?.product.id}
              onPointerDown={onPointerDown}
              onChoose={handleChoose}
            />
          </section>
        </div>

        {drag && (
          <motion.img
            ref={ghostRef}
            src={smallImage(drag.product.images[0])}
            alt=""
            className="dress-ghost"
            style={{ x, y }}
            aria-hidden="true"
          />
        )}

        <OutfitCard open={cardOpen} outfit={outfit} anchorOf={anchorOf} onClose={() => setCardOpen(false)} onBuy={buyOutfit} />

        <p className="visually-hidden" role="status">{announcement}</p>
      </main>
    </ReducedMotion>
  );
}
