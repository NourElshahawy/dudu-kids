// Product photos exist in two widths: the original (~900px) and a 480px copy in /products/480/.
// With Supabase only this file changes (Storage can resize on the fly).

const SMALL_WIDTH = 480;
const FULL_WIDTH = 900;

/** The 480px copy — for small spots (cards, basket, thumbnails) */
export const smallImage = (src) => src.replace("/products/", `/products/${SMALL_WIDTH}/`);

/**
 * <img {...productImageProps(src, "(max-width: 600px) 45vw, 240px")} />
 * The browser picks the smallest file that is sharp for the displayed size.
 */
export const productImageProps = (src, sizes) => ({
  src: smallImage(src),
  srcSet: `${smallImage(src)} ${SMALL_WIDTH}w, ${src} ${FULL_WIDTH}w`,
  sizes,
});
