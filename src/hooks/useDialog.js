import { useEffect, useRef } from "react";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

// ---- page scroll lock, shared by every open dialog (menu, drawer, modal, bottom sheet) ----
// iOS Safari ignores overflow:hidden on <body> for touch scrolling, so touches outside a dialog are
// blocked too. The scroll position itself is never changed: the scroll-driven home story stays put.
let locks = 0;
let saved = null;

const blockOutsideTouch = (event) => {
  if (!event.target.closest?.('[role="dialog"]')) event.preventDefault();
};

function lockPageScroll() {
  locks += 1;
  if (locks > 1) return;
  const { documentElement: html, body } = document;
  saved = { html: html.style.overflow, body: body.style.overflow };
  html.style.overflow = "hidden";
  body.style.overflow = "hidden";
  document.addEventListener("touchmove", blockOutsideTouch, { passive: false });
}

function unlockPageScroll() {
  locks = Math.max(0, locks - 1);
  if (locks > 0 || !saved) return;
  document.documentElement.style.overflow = saved.html;
  document.body.style.overflow = saved.body;
  document.removeEventListener("touchmove", blockOutsideTouch);
  saved = null;
}

/**
 * Shared behaviour for anything that opens on top of the page (menu, modal, drawer, bottom sheet):
 * Esc closes, the page behind doesn't scroll, focus moves in, Tab stays inside, and focus goes back
 * to where it was when it closes.
 * Returns a ref for the element that should get focus first; the dialog is its closest [role="dialog"].
 */
export default function useDialog(open, onClose) {
  const initialFocusRef = useRef(null);
  const onCloseRef = useRef(onClose);

  // always call the latest onClose without re-running the effect below
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return undefined;
    const previousFocus = document.activeElement;
    const dialog = () => initialFocusRef.current?.closest('[role="dialog"]');

    const handleKey = (event) => {
      if (event.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const container = dialog();
      if (!container) return;
      const focusable = [...container.querySelectorAll(FOCUSABLE)].filter((element) => element.offsetParent !== null || element === document.activeElement);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const outside = !container.contains(document.activeElement);
      if (event.shiftKey && (document.activeElement === first || outside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || outside)) {
        event.preventDefault();
        first.focus();
      }
    };

    lockPageScroll();
    document.addEventListener("keydown", handleKey);
    initialFocusRef.current?.focus();

    return () => {
      unlockPageScroll();
      document.removeEventListener("keydown", handleKey);
      previousFocus?.focus?.({ preventScroll: true });
    };
  }, [open]);

  return initialFocusRef;
}
