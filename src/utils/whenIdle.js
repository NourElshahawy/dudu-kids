/** Runs callback when the browser has nothing better to do (after the page has loaded). */
export function whenIdle(callback) {
  const start = () => (window.requestIdleCallback ? window.requestIdleCallback(callback, { timeout: 4000 }) : setTimeout(callback, 1500));
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
}
