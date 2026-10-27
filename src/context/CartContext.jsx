import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { loadCartLines, saveCartLines } from "@/services/cart.js";
import { getProductsByIds } from "@/services/products.js";
import LaundryBasket from "@/components/Cart/LaundryBasket.jsx";
import FallingItem from "@/components/Cart/FallingItem.jsx";
import CartDrawer from "@/components/Cart/CartDrawer.jsx";
import "@/components/Cart/Cart.css";

const CartContext = createContext(null);

// pieces from the home story have no size yet; this caps their quantity until one is chosen
const MAX_WITHOUT_SIZE = 10;

// one line per product + size; size is null for pieces added from the home story.
// A gift from a "لستة السبوع" is its own line: gift = { listId, itemId, max, babyName, parentName }
// (max = how many the list still needs when it was added).
const itemKey = (productId, size, gift) =>
  `${productId}:${size ?? "none"}${gift ? `:gift:${gift.listId}:${gift.itemId}` : ""}`;

export const maxQuantity = (item) => {
  const stock = item.size ? item.product.stock[item.size] ?? 0 : MAX_WITHOUT_SIZE;
  return item.gift ? Math.min(stock, item.gift.max) : stock;
};

function addItem(items, { product, size, quantity, gift = null }) {
  const key = itemKey(product.id, size, gift);
  const existing = items.find((item) => item.key === key);
  const limit = maxQuantity({ product, size, gift });
  if (limit <= 0) return items;

  if (existing) {
    const total = Math.min(existing.quantity + quantity, limit);
    return items.map((item) => (item.key === key ? { ...item, quantity: total } : item));
  }
  return [...items, { key, product, size, quantity: Math.min(quantity, limit), gift }];
}

// One basket for the whole site: any page can drop a product into it
export function CartProvider({ children }) {
  const basketRef = useRef(null);
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false); // saved basket loaded
  const [fallingItems, setFallingItems] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // restore the saved basket (anything added in the meantime is kept)
  useEffect(() => {
    let active = true;
    (async () => {
      const lines = await loadCartLines();
      const products = await getProductsByIds([...new Set(lines.map((line) => line.productId))]);
      if (!active) return;
      const byId = new Map(products.map((product) => [product.id, product]));
      const restored = lines
        .filter((line) => byId.has(line.productId))
        .reduce((list, line) => addItem(list, { product: byId.get(line.productId), size: line.size ?? null, quantity: line.quantity, gift: line.gift ?? null }), []);
      setItems((current) => current.reduce(addItem, restored));
      setReady(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    saveCartLines(items.map((item) => ({ productId: item.product.id, size: item.size, quantity: item.quantity, gift: item.gift ?? null })));
  }, [items, ready]);

  /**
   * addToCart(product, element) — the piece falls from `element` into the basket (no size: home story).
   * addToCart(product, element, { size, quantity }) — product page and quick add.
   * addToCart(product, element, { size, quantity, gift }) — a gift from a "لستة السبوع".
   */
  const addToCart = useCallback((product, fromElement, { size = null, quantity = 1, gift = null } = {}) => {
    if (!fromElement || !basketRef.current) {
      setItems((current) => addItem(current, { product, size, quantity, gift }));
      return;
    }

    const from = fromElement.getBoundingClientRect();
    const basket = basketRef.current.getBoundingClientRect();

    setFallingItems((current) => [
      ...current,
      {
        key: `${product.id}-${Date.now()}`,
        product,
        size,
        quantity,
        gift,
        from: { x: from.left, y: from.top, width: from.width, height: from.height },
        to: { x: basket.left + basket.width / 2, y: basket.top + basket.height * 0.35 },
      },
    ]);
  }, []);

  const handleLanded = useCallback((falling) => {
    setFallingItems((current) => current.filter((item) => item.key !== falling.key));
    setItems((current) => addItem(current, falling));
  }, []);

  const updateQuantity = useCallback((key, quantity) => {
    setItems((current) =>
      current.map((item) => (item.key === key ? { ...item, quantity: Math.max(1, Math.min(quantity, maxQuantity(item))) } : item))
    );
  }, []);

  const removeItem = useCallback((key) => setItems((current) => current.filter((item) => item.key !== key)), []);

  /** Chooses the size of a line (merges into an existing line with that size). */
  const setItemSize = useCallback((key, size) => {
    setItems((current) => {
      const item = current.find((line) => line.key === key);
      if (!item || item.size === size) return current;
      return addItem(current.filter((line) => line.key !== key), { ...item, size });
    });
  }, []);

  const clearCart = useCallback(() => setItems([]), []);
  const openCart = useCallback(() => setDrawerOpen(true), []);
  const closeCart = useCallback(() => setDrawerOpen(false), []);

  const value = useMemo(() => {
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    const hasUnpriced = items.some((item) => item.product.price == null);
    return {
      items,
      ready,
      count,
      // null when a piece has no price yet: totals can't be shown then
      subtotal: hasUnpriced ? null : items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
      hasUnpriced,
      missingSizes: items.filter((item) => !item.size).length,
      addToCart,
      updateQuantity,
      removeItem,
      setItemSize,
      clearCart,
      drawerOpen,
      openCart,
      closeCart,
    };
  }, [items, ready, drawerOpen, addToCart, updateQuantity, removeItem, setItemSize, clearCart, openCart, closeCart]);

  return (
    <CartContext.Provider value={value}>
      {children}

      <LaundryBasket ref={basketRef} items={items} count={value.count} onOpen={openCart} expanded={drawerOpen} />
      {fallingItems.map((falling) => (
        <FallingItem key={falling.key} falling={falling} onLanded={handleLanded} />
      ))}
      <CartDrawer />
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
