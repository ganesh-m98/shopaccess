import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useCatalog } from './CatalogContext';
import type { CartItem, CartLine, CartTotals } from '@/lib/types';

const CART_KEY = 'tmsons_cart';

interface CartValue {
  items: CartItem[];
  lines: CartLine[];
  totals: CartTotals;
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  qtyOf: (productId: string, variantId: string) => number;
  setQty: (productId: string, variantId: string, qty: number) => void;
  increment: (productId: string, variantId: string) => void;
  decrement: (productId: string, variantId: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartValue | null>(null);

const loadCart = (): CartItem[] => {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const { products, settings } = useCatalog();
  const [items, setItems] = useState<CartItem[]>(loadCart);
  const [isOpen, setOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const setQty = useCallback((productId: string, variantId: string, qty: number) => {
    setItems((current) => {
      const rest = current.filter(
        (i) => !(i.productId === productId && i.variantId === variantId),
      );
      return qty > 0 ? [...rest, { productId, variantId, qty }] : rest;
    });
  }, []);

  const qtyOf = useCallback(
    (productId: string, variantId: string) =>
      items.find((i) => i.productId === productId && i.variantId === variantId)?.qty ?? 0,
    [items],
  );

  const increment = useCallback(
    (productId: string, variantId: string) =>
      setQty(productId, variantId, qtyOf(productId, variantId) + 1),
    [qtyOf, setQty],
  );

  const decrement = useCallback(
    (productId: string, variantId: string) =>
      setQty(productId, variantId, qtyOf(productId, variantId) - 1),
    [qtyOf, setQty],
  );

  const clear = useCallback(() => setItems([]), []);

  const lines = useMemo<CartLine[]>(() => {
    return items.flatMap((item) => {
      const product = products.find((p) => p.id === item.productId);
      const variant = product?.variants.find((v) => v.id === item.variantId);
      if (!product || !variant) return [];
      return [{ ...item, product, variant, lineTotal: variant.price * item.qty }];
    });
  }, [items, products]);

  const totals = useMemo<CartTotals>(() => {
    const itemTotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
    const savings = lines.reduce((sum, l) => sum + (l.variant.mrp - l.variant.price) * l.qty, 0);
    const freeDelivery =
      itemTotal === 0 ||
      (settings.freeDeliveryAbove > 0 && itemTotal >= settings.freeDeliveryAbove);
    const deliveryFee = freeDelivery ? 0 : settings.deliveryFee;

    return {
      itemCount: lines.reduce((sum, l) => sum + l.qty, 0),
      itemTotal,
      savings,
      deliveryFee,
      grandTotal: itemTotal + deliveryFee,
      meetsMinimum: itemTotal >= settings.minOrderValue,
      shortfall: Math.max(0, settings.minOrderValue - itemTotal),
    };
  }, [lines, settings]);

  const value = useMemo(
    () => ({
      items,
      lines,
      totals,
      isOpen,
      setOpen,
      qtyOf,
      setQty,
      increment,
      decrement,
      clear,
    }),
    [items, lines, totals, isOpen, qtyOf, setQty, increment, decrement, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};
