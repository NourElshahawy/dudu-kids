import { forwardRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext.jsx";
import Modal from "@/components/Modal/Modal.jsx";
import { GALLERY_SIZES, productImageProps, smallImage } from "@/utils/image.js";
import "./ProductGallery.css";

/**
 * Main image + thumbnails (only when there is more than one image).
 * Clicking the image opens it big; inside, a click zooms in on that point.
 * The ref points at the main <img> (the add-to-cart animation starts from it).
 */
const ProductGallery = forwardRef(function ProductGallery({ images, name, category }, imageRef) {
  const { t } = useLanguage();
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(null); // { x, y } in % or null

  const handleZoomClick = (event) => {
    if (zoom) return setZoom(null);
    const box = event.currentTarget.getBoundingClientRect();
    setZoom({ x: ((event.clientX - box.left) / box.width) * 100, y: ((event.clientY - box.top) / box.height) * 100 });
  };

  const closeModal = () => {
    setOpen(false);
    setZoom(null);
  };

  return (
    <div className="product-gallery" data-category={category}>
      <button type="button" className="product-gallery-main" onClick={() => setOpen(true)} aria-label={t("product.zoom")}>
        {/* the page's biggest picture (LCP): fetched first */}
        <img ref={imageRef} {...productImageProps(images[active], GALLERY_SIZES)} alt={name} fetchPriority="high" decoding="async" />
        <span className="product-gallery-zoom-hint" aria-hidden="true">⌕</span>
      </button>

      {images.length > 1 && (
        <div className="product-gallery-thumbs">
          {images.map((src, index) => (
            <button
              key={src}
              type="button"
              className="product-gallery-thumb"
              aria-pressed={index === active}
              aria-label={t("product.imageNumber", { number: index + 1 })}
              onClick={() => setActive(index)}
            >
              <img src={smallImage(src)} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      <Modal open={open} onClose={closeModal} title={name} wide>
        <button
          type="button"
          className={`product-gallery-zoomed ${zoom ? "product-gallery-zoomed-in" : ""}`}
          onClick={handleZoomClick}
          aria-label={t(zoom ? "product.zoomOut" : "product.zoomIn")}
        >
          <img
            src={images[active]}
            alt={name}
            style={zoom ? { transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
          />
        </button>
      </Modal>
    </div>
  );
});

export default ProductGallery;
