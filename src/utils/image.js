// Product photos exist in three widths: the original (~900px), a 480px copy in /products/480/ and a 320px copy
// in /products/320/ (phone product cards). With Supabase only this file changes (Storage can resize on the fly).

const TINY_WIDTH = 320;
const SMALL_WIDTH = 480;
const FULL_WIDTH = 900;

/** The 480px copy — for small spots (basket, cart lines, thumbnails) */
export const smallImage = (src) => src.replace("/products/", `/products/${SMALL_WIDTH}/`);

const tinyImage = (src) => src.replace("/products/", `/products/${TINY_WIDTH}/`);

// how wide product pictures show (the browser picks the file from these). The build preloads the first
// screen's pictures with the same values (vite.config.js), so they must stay in sync — hence shared here.
// Cards: two columns on phones, the picture is ~40% of the screen width after the card's padding.
export const CARD_SIZES = "(max-width: 600px) 40vw, 240px";
export const GALLERY_SIZES = "(max-width: 900px) 90vw, 560px";

/**
 * <img {...productImageProps(src, CARD_SIZES)} />
 * The browser picks the smallest file that is sharp for the displayed size.
 */
export const productImageProps = (src, sizes) => ({
  src: smallImage(src),
  srcSet: `${tinyImage(src)} ${TINY_WIDTH}w, ${smallImage(src)} ${SMALL_WIDTH}w, ${src} ${FULL_WIDTH}w`,
  sizes,
});
