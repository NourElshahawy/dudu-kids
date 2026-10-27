import { useRef } from "react";
import { useScroll } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext.jsx";
import useNearViewport from "@/hooks/useNearViewport.js";
import useElementSize from "@/hooks/useElementSize.js";
import ClotheslineWorld from "./ClotheslineWorld.jsx";
import "./Clothesline.css";

export default function ClotheslineSection() {
  const { t } = useLanguage();
  const sectionRef = useRef(null);
  const near = useNearViewport(sectionRef);
  const sceneRef = useRef(null);
  const size = useElementSize(sceneRef);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });

  return (
    <section ref={sectionRef} className="clothesline-section" data-paused={!near || undefined} aria-label={t("home.clothesline.label")}>
      <div ref={sceneRef} className="clothesline-scene">
        {size.width > 0 && (
          <ClotheslineWorld width={size.width} height={size.height} progress={scrollYProgress} />
        )}
      </div>
    </section>
  );
}
