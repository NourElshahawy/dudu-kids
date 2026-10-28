// A picture that fails to load (missing file, bad connection) shows a soft placeholder instead of the
// browser's broken-image icon. One listener for the whole site; each image is replaced only once.
const PLACEHOLDER =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="16" fill="#f1e9f8"/>' +
      '<path d="M60 38c-6 0-9 4-9 8m9-8c6 0 9 4 9 8l-9 6-30 20h78L69 52" fill="none" stroke="#c3a6d8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  );

export function installImageFallback() {
  document.addEventListener(
    "error",
    (event) => {
      const image = event.target;
      if (!(image instanceof HTMLImageElement) || image.dataset.fallback) return;
      image.dataset.fallback = "true";
      image.removeAttribute("srcset");
      image.src = PLACEHOLDER;
    },
    true // image errors don't bubble: listen while capturing
  );
}
