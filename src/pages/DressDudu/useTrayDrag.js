import { useCallback, useEffect, useRef, useState } from "react";
import { animate, useMotionValue, useReducedMotion } from "framer-motion";

const DRAG_THRESHOLD = 8; // px of movement before a press becomes a drag (less = a tap)

/**
 * Drag a tray thumbnail onto Dudu with pointer events (mouse, touch, pen).
 * Returns the ghost position (motion values, no re-render per move), the current drag
 * ({ product, origin, over }) and the handlers for the thumbnails.
 * onDrop(product, ghostRect) is called when the piece is released over the drop zone;
 * released anywhere else, the ghost flies back to its thumbnail.
 */
export default function useTrayDrag({ dropZoneRef, ghostRef, onDrop }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const [drag, setDrag] = useState(null);
  const justDragged = useRef(false);
  const cleanup = useRef(null);
  const reduceMotion = useReducedMotion();

  const isOverDropZone = (pointX, pointY) => {
    const rect = dropZoneRef.current?.getBoundingClientRect();
    return !!rect && pointX >= rect.left && pointX <= rect.right && pointY >= rect.top && pointY <= rect.bottom;
  };

  // never leave window listeners behind (e.g. the page changes in the middle of a drag)
  useEffect(() => () => cleanup.current?.(), []);

  const onPointerDown = useCallback(
    (product, event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      const thumbnail = event.currentTarget;
      const { pointerId, clientX: startX, clientY: startY } = event;
      let dragging = false;
      justDragged.current = false;

      const move = (moveEvent) => {
        if (moveEvent.pointerId !== pointerId) return;
        if (!dragging) {
          if (Math.hypot(moveEvent.clientX - startX, moveEvent.clientY - startY) < DRAG_THRESHOLD) return;
          dragging = true;
          justDragged.current = true;
          setDrag({ product, origin: thumbnail.getBoundingClientRect(), over: false });
        }
        moveEvent.preventDefault();
        x.set(moveEvent.clientX);
        y.set(moveEvent.clientY);
        const over = isOverDropZone(moveEvent.clientX, moveEvent.clientY);
        setDrag((current) => (current && current.over !== over ? { ...current, over } : current));
      };

      const finish = (endEvent, cancelled) => {
        if (endEvent.pointerId !== pointerId) return;
        cleanup.current?.();
        if (!dragging) return;

        const dropped = !cancelled && isOverDropZone(endEvent.clientX, endEvent.clientY);
        if (dropped) {
          onDrop(product, ghostRef.current?.getBoundingClientRect());
          setDrag(null);
          return;
        }
        // back to the tray
        const origin = thumbnail.getBoundingClientRect();
        const home = { x: origin.left + origin.width / 2, y: origin.top + origin.height / 2 };
        if (reduceMotion) {
          setDrag(null);
          return;
        }
        const spring = { type: "spring", stiffness: 320, damping: 28 };
        animate(x, home.x, spring);
        animate(y, home.y, spring).then(() => setDrag(null));
        setDrag((current) => current && { ...current, over: false, returning: true });
      };

      const up = (upEvent) => finish(upEvent, false);
      const cancel = (cancelEvent) => finish(cancelEvent, true);
      window.addEventListener("pointermove", move, { passive: false });
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", cancel);
      cleanup.current = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", cancel);
        cleanup.current = null;
      };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onDrop, reduceMotion]
  );

  /** true right after a drag: the thumbnail's click event that follows must not dress Dudu again */
  const consumeDrag = () => {
    const was = justDragged.current;
    justDragged.current = false;
    return was;
  };

  return { x, y, drag, onPointerDown, consumeDrag };
}
