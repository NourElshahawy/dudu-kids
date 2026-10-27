import { forwardRef, useEffect } from "react";
import { motion, useAnimate, useReducedMotion } from "framer-motion";
import { productImageProps } from "@/utils/image.js";
import "./DressableDudu.css";

const CANVAS = { width: 830, height: 1085 };

const layer = (name, className = "") => (
  <img key={name} src={`/mascot/${name}.webp`} alt="" className={`dudu-layer ${className}`} draggable="false" />
);

// Dudu's own paws, cut out of his layers: centre (x, y) in % of the canvas, radius r in canvas px.
// They peek out of sleeves and trouser legs, so the clothes look worn.
const PAW_CROPS = {
  hand: { layer: "arm-left", x: 16.5, y: 70.5, r: 85 },
  leftFoot: { layer: "leg-left", x: 19.8, y: 89.6, r: 95 },
  rightFoot: { layer: "leg-right", x: 73.2, y: 90, r: 95 },
};

// The left arm hangs from this shoulder point; mirrored around Dudu's middle it becomes the resting right arm.
const SHOULDER = { x: 0.289, y: 0.562 };
const RAISED_ANGLE = 90; // the mirrored arm at this angle sits where the waving arm is
const ARM_SPRING = { type: "spring", stiffness: 170, damping: 15 };

/**
 * A paw cut out of Dudu's art, placed at point (x, y) in % of the garment photo.
 * pieceWidth = the garment's width in % of the canvas, so the paw keeps Dudu's own scale.
 */
function Paw({ crop, at, pieceWidth, mirror = false }) {
  const [x, y] = at;
  const rx = (crop.r / CANVAS.width) * 100;
  const ry = (crop.r / CANVAS.height) * 100;
  return (
    <img
      src={`/mascot/${crop.layer}.webp`}
      alt=""
      draggable="false"
      className="dudu-paw"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        width: `${10000 / pieceWidth}%`,
        translate: `-${crop.x}% -${crop.y}%`,
        clipPath: `ellipse(${rx}% ${ry}% at ${crop.x}% ${crop.y}%)`,
        transformOrigin: `${crop.x}% ${crop.y}%`,
        scale: mirror ? "-1 1" : undefined,
      }}
    />
  );
}

/**
 * One worn piece, placed by its dressAnchor (% of Dudu's 830 x 1085 canvas), with Dudu's paws
 * behind its cuffs (anchor.hands) and hems (anchor.feet), given in % of the garment photo.
 * launch = where it starts when just put on ({ dx, dy, scale } in px from its place) → springs into place.
 */
function WornPiece({ product, anchor, launch, registerPiece }) {
  // reduced motion: the piece is simply there (no flight from the tray)
  const reduceMotion = useReducedMotion();
  const [leftHand, rightHand] = anchor.hands ?? [];
  const [leftFoot, rightFoot] = anchor.feet ?? [];

  return (
    <motion.div
      ref={(element) => registerPiece?.(product.id, element)}
      className="dudu-piece"
      style={{ left: `${anchor.x}%`, top: `${anchor.y}%`, width: `${anchor.width}%`, rotate: anchor.rotate ?? 0 }}
      initial={launch && !reduceMotion ? { x: launch.dx, y: launch.dy, scale: launch.scale } : false}
      animate={{ x: 0, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
    >
      {leftHand && <Paw crop={PAW_CROPS.hand} at={leftHand} pieceWidth={anchor.width} />}
      {rightHand && <Paw crop={PAW_CROPS.hand} at={rightHand} pieceWidth={anchor.width} mirror />}
      {leftFoot && <Paw crop={PAW_CROPS.leftFoot} at={leftFoot} pieceWidth={anchor.width} />}
      {rightFoot && <Paw crop={PAW_CROPS.rightFoot} at={rightFoot} pieceWidth={anchor.width} />}
      <img
        data-piece-id={product.id}
        {...productImageProps(product.images[0], "(max-width: 900px) 80vw, 460px")}
        alt=""
        draggable="false"
        className="dudu-piece-image"
      />
    </motion.div>
  );
}

/**
 * The right arm: waving when nothing is worn on top, otherwise a mirrored copy of the left arm
 * that springs down to rest under the clothes (and back up when they come off).
 */
function RightArm({ down }) {
  const reduceMotion = useReducedMotion();
  const instant = { duration: 0 };
  // The two drawings overlap at the top of the swing, so they swap there:
  // going down → swap at once, then the arm springs down; going up → spring up, then swap.
  const swapAtTop = down || reduceMotion ? instant : { delay: 0.35, duration: 0.05 };

  return (
    <>
      <motion.img
        src="/mascot/arm-right.webp"
        alt=""
        draggable="false"
        className="dudu-layer"
        initial={false}
        animate={{ opacity: down ? 0 : 1 }}
        transition={swapAtTop}
      />
      <div className="dudu-mirror">
        <motion.img
          src="/mascot/arm-left.webp"
          alt=""
          draggable="false"
          className="dudu-layer"
          style={{ originX: SHOULDER.x, originY: SHOULDER.y }}
          initial={false}
          animate={{ rotate: down ? 0 : RAISED_ANGLE, opacity: down ? 1 : 0 }}
          transition={{ rotate: reduceMotion ? instant : ARM_SPRING, opacity: swapAtTop }}
        />
      </div>
    </>
  );
}

/**
 * Layered Dudu that can wear clothes.
 * Order: legs → bottom → body → arms → top / full → head → face (collars and hoods sit behind the face).
 * With a bottom or full piece his sitting legs are hidden (the garment is his legs, only his feet peek out);
 * with a top or full piece his waving arm comes down under the sleeve.
 * happyKey: change it to make Dudu jump and close his eyes happily.
 * The ref points at the canvas (drop zone, and the base for the % positions).
 */
const DressableDudu = forwardRef(function DressableDudu(
  { outfit, anchorOf = (product) => product.dressAnchor, launch, happyKey, happy = false, registerPiece, label, className = "", children },
  canvasRef
) {
  const [scope, animate] = useAnimate();
  const reduceMotion = useReducedMotion();
  const legsCovered = Boolean(outfit.bottom || outfit.full);
  const armsCovered = Boolean(outfit.top || outfit.full);

  useEffect(() => {
    if (!happyKey || reduceMotion || !scope.current) return;
    animate(scope.current, { y: ["0%", "-7%", "0%", "-2.5%", "0%"] }, { duration: 0.7, ease: "easeOut" });
  }, [happyKey, reduceMotion, animate, scope]);

  const piece = (slot) => {
    const product = outfit[slot];
    if (!product) return null;
    return (
      <WornPiece
        key={product.id}
        product={product}
        anchor={anchorOf(product)}
        launch={launch?.productId === product.id ? launch : null}
        registerPiece={registerPiece}
      />
    );
  };

  return (
    <div className={`dressable-dudu ${happy ? "dressable-dudu-happy" : ""} ${className}`} role="img" aria-label={label}>
      <div ref={scope} className="dressable-dudu-jump">
        <div ref={canvasRef} className="dressable-dudu-canvas">
          {!legsCovered && layer("leg-left")}
          {!legsCovered && layer("leg-right")}
          {piece("bottom")}
          {layer("body")}
          {layer("arm-left")}
          <RightArm down={armsCovered} />
          {piece("top")}
          {piece("full")}
          {layer("head")}
          {layer("eyes-open", "dudu-eyes-open")}
          {layer("eyes-closed", "dudu-eyes-closed")}
          {layer("nose-mouth")}
          {children}
        </div>
      </div>
    </div>
  );
});

export default DressableDudu;
