import { useRef } from "react";
import { useScroll } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext.jsx";
import useNearViewport from "@/hooks/useNearViewport.js";
import useElementSize from "@/hooks/useElementSize.js";
import WardrobeScene from "./WardrobeScene.jsx";
import "./Wardrobe.css";

export default function WardrobeSection() {
  const { t } = useLanguage();
  const sectionRef = useRef(null);
  const near = useNearViewport(sectionRef);
  const sceneRef = useRef(null);
  const size = useElementSize(sceneRef);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });

  return (
    <section ref={sectionRef} className="wardrobe-section" data-paused={!near || undefined} aria-label={t("home.wardrobe.label")}>
      <div ref={sceneRef} className="wardrobe-scene">
        {size.width > 0 && <WardrobeScene width={size.width} height={size.height} progress={scrollYProgress} />}
      </div>
    </section>
  );
}
