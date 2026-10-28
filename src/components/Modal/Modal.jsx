import { AnimatePresence, motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext.jsx";
import useDialog from "@/hooks/useDialog.js";
import ReducedMotion from "@/components/ReducedMotion/ReducedMotion.jsx";
import "./Modal.css";

/** <Modal open={open} onClose={close} title="...">content</Modal> — wide: for images and tables */
export default function Modal({ open, onClose, title, wide = false, children }) {
  const { t } = useLanguage();
  const closeRef = useDialog(open, onClose);

  return (
    <ReducedMotion>
      <AnimatePresence>
        {open && (
          <motion.div
            className="modal-backdrop"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              className={`modal-panel ${wide ? "modal-panel-wide" : ""}`}
              role="dialog"
              aria-modal="true"
              aria-label={title}
              onClick={(event) => event.stopPropagation()}
              initial={{ y: 30, scale: 0.97 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 30, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
            >
              <div className="modal-header">
                <h2 className="modal-title">{title}</h2>
                <button ref={closeRef} type="button" className="modal-close" onClick={onClose} aria-label={t("common.close")}>
                  ✕
                </button>
              </div>
              <div className="modal-body">{children}</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ReducedMotion>
  );
}
