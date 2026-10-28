import { Suspense } from "react";
import { Outlet, ScrollRestoration } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext.jsx";
import { CartProvider } from "@/context/CartContext.jsx";
import { FavoritesProvider } from "@/context/FavoritesContext.jsx";
import { ChildProfilesProvider } from "@/context/ChildProfilesContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import SiteHeader from "@/components/Header/SiteHeader.jsx";
import Footer from "@/components/Footer/Footer.jsx";
import DuduMessage from "@/components/DuduMessage/DuduMessage.jsx";
import OfflineNotice from "@/components/OfflineNotice/OfflineNotice.jsx";

function PageLoader() {
  const { t } = useLanguage();
  return (
    <main className="inner-page" role="status">
      <DuduMessage text={t("common.loading")} balloon="blue" compact />
    </main>
  );
}

// Logo, balloon menu, basket and footer stay on every page
export default function SiteLayout() {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <ChildProfilesProvider>
          <CartProvider>
            <SiteHeader />
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
            <Footer />
            <OfflineNotice />

            {/* new page → top, back/forward → where you were.
                Filter changes keep the position with setSearchParams(..., { preventScrollReset: true }) */}
            <ScrollRestoration />
          </CartProvider>
        </ChildProfilesProvider>
      </FavoritesProvider>
    </AuthProvider>
  );
}
