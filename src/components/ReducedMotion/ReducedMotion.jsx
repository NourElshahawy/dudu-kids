import { MotionConfig } from "framer-motion";

/**
 * Framer Motion respects the visitor's "reduce motion" setting inside this.
 * Every part of the site that animates with Framer Motion wraps itself in it (home story, menu, cart
 * drawer, falling pieces, modals, dress Dudu), so Framer Motion is only downloaded where it's used.
 */
export default function ReducedMotion({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
