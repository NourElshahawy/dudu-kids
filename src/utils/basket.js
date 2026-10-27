// Pages where the floating basket would get in the way (the cart itself, the checkout form, the thank-you page)
const PAGES_WITHOUT_BASKET = ["/cart", "/checkout", "/order/success"];

export const isBasketHidden = (pathname) => PAGES_WITHOUT_BASKET.includes(pathname.replace(/\/$/, "") || "/");
