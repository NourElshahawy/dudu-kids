import { useRef } from "react";
import { useScroll } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext.jsx";
import useNearViewport from "@/hooks/useNearViewport.js";
import useElementSize from "@/hooks/useElementSize.js";
import GiftScene from "./GiftScene.jsx";
import "./Gift.css";

export default function GiftSection() {
  const { t } = useLanguage();
  const sectionRef = useRef(null);
  const near = useNearViewport(sectionRef);
  const sceneRef = useRef(null);
  const size = useElementSize(sceneRef);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });

  return (
    <section ref={sectionRef} className="gift-section" data-paused={!near || undefined} aria-label={t("home.gift.label")}>
      <div ref={sceneRef} className="gift-scene">
        {size.width > 0 && <GiftScene width={size.width} height={size.height} progress={scrollYProgress} />}
      </div>
    </section>
  );
}
