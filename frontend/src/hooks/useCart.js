import { useState, useEffect, useCallback } from 'react';
import { getItemUnitPrice } from '../utils/cart';

const storageKey = (slug) => `menugen_cart_${slug}`;

const loadCart = (slug) => {
  try {
    const raw = localStorage.getItem(storageKey(slug));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveCart = (slug, lines) => {
  try {
    localStorage.setItem(storageKey(slug), JSON.stringify(lines));
  } catch {
    /* quota */
  }
};

export const useCart = (slug) => {
  const [lines, setLines] = useState([]);

  useEffect(() => {
    if (slug) setLines(loadCart(slug));
  }, [slug]);

  useEffect(() => {
    if (slug) saveCart(slug, lines);
  }, [slug, lines]);

  const addItem = useCallback((item) => {
    const unitPrice = getItemUnitPrice(item);
    setLines((prev) => {
      const existing = prev.find((l) => l.itemId === item.id);
      if (existing) {
        return prev.map((l) =>
          l.itemId === item.id ? { ...l, quantity: l.quantity + 1 } : l
        );
      }
      return [
        ...prev,
        {
          itemId: item.id,
          name: item.name,
          quantity: 1,
          unitPrice,
          imageUrl: item.image_url,
        },
      ];
    });
  }, []);

  const setQuantity = useCallback((itemId, quantity) => {
    setLines((prev) => {
      if (quantity <= 0) return prev.filter((l) => l.itemId !== itemId);
      return prev.map((l) => (l.itemId === itemId ? { ...l, quantity } : l));
    });
  }, []);

  const removeItem = useCallback((itemId) => {
    setLines((prev) => prev.filter((l) => l.itemId !== itemId));
  }, []);

  const clearCart = useCallback(() => setLines([]), []);

  const itemCount = lines.reduce((n, l) => n + l.quantity, 0);

  return {
    lines,
    itemCount,
    addItem,
    setQuantity,
    removeItem,
    clearCart,
  };
};

export default useCart;
