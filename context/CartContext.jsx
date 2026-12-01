import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";

const STORAGE_KEY = "grazyela_moldes_cart_v1";

const CartContext = createContext({
  items: [],
  isOpen: false,
  count: 0,
  totalCents: 0,
  openCart: () => {},
  closeCart: () => {},
  addItem: () => {},
  removeItem: () => {},
  clearCart: () => {},
});

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // ignora erro de localStorage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignora erro de localStorage
    }
  }, [items, hydrated]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback((newItem) => {
    const key = `${newItem.moldeId}::${newItem.variationId || "default"}`;
    setItems((prev) => {
      const exists = prev.some((it) => it.key === key);
      if (exists) {
        return prev.map((it) => (it.key === key ? { ...newItem, key } : it));
      }
      return [...prev, { ...newItem, key }];
    });
    setIsOpen(true);
  }, []);

  const removeItem = useCallback((key) => {
    setItems((prev) => prev.filter((it) => it.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalCents = useMemo(
    () => items.reduce((acc, it) => acc + (Number(it.unitAmount) || 0), 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      isOpen,
      count: items.length,
      totalCents,
      openCart,
      closeCart,
      addItem,
      removeItem,
      clearCart,
    }),
    [items, isOpen, totalCents, openCart, closeCart, addItem, removeItem, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
