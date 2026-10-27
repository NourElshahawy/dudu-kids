import { useEffect, useRef } from "react";

/**
 * Shared behaviour for anything that opens on top of the page (menu, modal, bottom sheet):
 * Esc closes, the page behind doesn't scroll, focus moves in and goes back when closed.
 * Returns a ref for the element that should get focus first.
 */
export default function useDialog(open, onClose) {
  const initialFocusRef = useRef(null);
  const onCloseRef = useRef(onClose);

  // always call the latest onClose without re-running the effect below
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const handleKey = (event) => event.key === "Escape" && onCloseRef.current();

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKey);
    initialFocusRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKey);
      previousFocus?.focus?.();
    };
  }, [open]);

  return initialFocusRef;
}
