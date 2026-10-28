import { motion } from "framer-motion";
import { smallImage } from "@/utils/image.js";
import ReducedMotion from "@/components/ReducedMotion/ReducedMotion.jsx";

// the pins let go: the piece jumps a little, then drops into the basket
export default function FallingItem({ falling, onLanded }) {
  const { from, to, product } = falling;
  const endX = to.x - from.width / 2;
  const endY = to.y - from.height / 2;

  return (
    <ReducedMotion>
      <motion.img
        src={smallImage(product.images[0])}
        alt=""
        className="falling-item"
        style={{ width: from.width, height: from.height }}
        initial={{ x: from.x, y: from.y, rotate: 0, scale: 1 }}
        animate={{
          x: [from.x, from.x, endX],
          y: [from.y, from.y - 30, endY],
          rotate: [0, -8, 18],
          scale: [1, 1.04, 0.35],
        }}
        transition={{ duration: 0.85, times: [0, 0.2, 1], ease: ["easeOut", "easeIn"] }}
        onAnimationComplete={() => onLanded(falling)}
      />
    </ReducedMotion>
  );
}
