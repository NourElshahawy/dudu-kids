// Pages where the floating basket would get in the way (the cart itself, the checkout form, the thank-you page,
// and making a gift list — nothing is bought there, and its summary bar sits at the bottom)
const PAGES_WITHOUT_BASKET = ["/cart", "/checkout", "/order/success", "/gift-list/new"];

export const isBasketHidden = (pathname) => PAGES_WITHOUT_BASKET.includes(pathname.replace(/\/$/, "") || "/");
