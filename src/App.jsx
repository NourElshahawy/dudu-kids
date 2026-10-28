import { lazy } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { LanguageProvider } from "@/context/LanguageContext.jsx";
import SiteLayout from "@/components/Layout/SiteLayout.jsx";
import RequireAuth from "@/components/RequireAuth/RequireAuth.jsx";
import ErrorPage from "@/pages/Error/ErrorPage.jsx";

// every page is loaded on demand (index.html starts downloading the home page right away on "/")
const Home = lazy(() => import("@/pages/Home/Home.jsx"));
const NotFound = lazy(() => import("@/pages/NotFound/NotFound.jsx"));
const ShopPage = lazy(() => import("@/pages/Shop/ShopPage.jsx"));
const ProductPage = lazy(() => import("@/pages/Product/ProductPage.jsx"));
const SearchPage = lazy(() => import("@/pages/Search/SearchPage.jsx"));
const FavoritesPage = lazy(() => import("@/pages/Favorites/FavoritesPage.jsx"));
const CartPage = lazy(() => import("@/pages/Cart/CartPage.jsx"));
const CheckoutPage = lazy(() => import("@/pages/Checkout/CheckoutPage.jsx"));
const OrderSuccessPage = lazy(() => import("@/pages/OrderSuccess/OrderSuccessPage.jsx"));
const LoginPage = lazy(() => import("@/pages/Account/LoginPage.jsx"));
const RegisterPage = lazy(() => import("@/pages/Account/RegisterPage.jsx"));
const AccountPage = lazy(() => import("@/pages/Account/AccountPage.jsx"));
const OrdersPage = lazy(() => import("@/pages/Account/OrdersPage.jsx"));
const AddressesPage = lazy(() => import("@/pages/Account/AddressesPage.jsx"));
const SizesPage = lazy(() => import("@/pages/Sizes/SizesPage.jsx"));
const ShippingPage = lazy(() => import("@/pages/Shipping/ShippingPage.jsx"));
const ReturnsPage = lazy(() => import("@/pages/Returns/ReturnsPage.jsx"));
const ContactPage = lazy(() => import("@/pages/Contact/ContactPage.jsx"));
const AboutPage = lazy(() => import("@/pages/About/AboutPage.jsx"));
const FaqPage = lazy(() => import("@/pages/Faq/FaqPage.jsx"));
const DressDuduPage = lazy(() => import("@/pages/DressDudu/DressDuduPage.jsx"));
const GiftListNewPage = lazy(() => import("@/pages/GiftList/GiftListNewPage.jsx"));
const GiftListPage = lazy(() => import("@/pages/GiftList/GiftListPage.jsx"));
const GrowWithDuduPage = lazy(() => import("@/pages/GrowWithDudu/GrowWithDuduPage.jsx"));
const DuduAgainPage = lazy(() => import("@/pages/DuduAgain/DuduAgainPage.jsx"));
const PrivacyPage = lazy(() => import("@/pages/Legal/PrivacyPage.jsx"));
const TermsPage = lazy(() => import("@/pages/Legal/TermsPage.jsx"));

const router = createBrowserRouter([
  {
    element: <SiteLayout />,
    // last resort (the layout itself failed): the error page alone
    errorElement: <ErrorPage />,
    children: [
      {
        // a page that breaks (or can't load after a new deploy) shows the error page inside the layout
        errorElement: <ErrorPage />,
        children: [
          { index: true, element: <Home /> },

          // shop
          { path: "shop", element: <ShopPage /> },
          { path: "shop/:category", element: <ShopPage /> },
          { path: "product/:slug", element: <ProductPage /> },
          { path: "search", element: <SearchPage /> },
          { path: "favorites", element: <FavoritesPage /> },

          // cart & checkout
          { path: "cart", element: <CartPage /> },
          { path: "checkout", element: <CheckoutPage /> },
          { path: "order/success", element: <OrderSuccessPage /> },

          // account
          { path: "account/login", element: <LoginPage /> },
          { path: "account/register", element: <RegisterPage /> },
          {
            element: <RequireAuth />, // logged-in customers only
            children: [
              { path: "account", element: <AccountPage /> },
              { path: "account/orders", element: <OrdersPage /> },
              { path: "account/addresses", element: <AddressesPage /> },
            ],
          },

          // help & info
          { path: "sizes", element: <SizesPage /> },
          { path: "shipping", element: <ShippingPage /> },
          { path: "returns", element: <ReturnsPage /> },
          { path: "contact", element: <ContactPage /> },
          { path: "about", element: <AboutPage /> },
          { path: "faq", element: <FaqPage /> },
          { path: "privacy", element: <PrivacyPage /> },
          { path: "terms", element: <TermsPage /> },

          // the dudu features
          { path: "dress-dudu", element: <DressDuduPage /> },
          { path: "grow-with-dudu", element: <GrowWithDuduPage /> },
          { path: "gift-list/new", element: <GiftListNewPage /> },
          { path: "gift-list/:id", element: <GiftListPage /> },
          { path: "dudu-again", element: <DuduAgainPage /> },

          { path: "*", element: <NotFound /> },
        ],
      },
    ],
  },
]);

export default function App() {
  return (
    <LanguageProvider>
      {/* reduced motion for Framer Motion: components/ReducedMotion, inside each part that animates with it */}
      <RouterProvider router={router} />
    </LanguageProvider>
  );
}
