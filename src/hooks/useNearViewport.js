import { useInView } from "framer-motion";

/**
 * true while the element is on screen or within one screen of it.
 * Home scenes use it to pause their looping CSS animations when far away:
 * <section data-paused={!near || undefined}> + the [data-paused] rule in base.css
 */
export default function useNearViewport(ref) {
  return useInView(ref, { margin: "100% 0px 100% 0px" });
}
