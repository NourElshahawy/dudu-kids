import ClotheslineSection from "@/sections/Clothesline/ClotheslineSection.jsx";
import WardrobeSection from "@/sections/Wardrobe/WardrobeSection.jsx";
import GiftSection from "@/sections/Gift/GiftSection.jsx";
import NightSection from "@/sections/Night/NightSection.jsx";
import usePageTitle from "@/hooks/usePageTitle.js";
import OrderBalloons from "@/components/OrderBalloons/OrderBalloons.jsx";
import ReducedMotion from "@/components/ReducedMotion/ReducedMotion.jsx";

// the footer comes from SiteLayout
export default function Home() {
  usePageTitle("pages.home");

  return (
    <ReducedMotion>
      <main>
        <ClotheslineSection />
        <WardrobeSection />
        <GiftSection />
        <NightSection />
        {/* a separate fixed layer on top of the story */}
        <OrderBalloons />
      </main>
    </ReducedMotion>
  );
}
