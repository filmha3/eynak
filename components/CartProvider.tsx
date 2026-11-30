'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type CartItem = { productId: string; variant: string | null; quantity: number };
type Ctx = {
  items: CartItem[]; count: number; ready: boolean;
  add: (i: CartItem) => void; setQty: (id: string, variant: string | null, q: number) => void;
  remove: (id: string, variant: string | null) => void; clear: () => void;
};
const KEY = 'eyewear-cart-v1';
const same = (a: CartItem, id: string, v: string | null) => a.productId === id && a.variant === v;
const CartCtx = createContext<Ctx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setItems(JSON.parse(raw)); } catch { /* ignore */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* ignore */ }
  }, [items, ready]);

  const add = useCallback((i: CartItem) => setItems((cur) => {
    const hit = cur.find((x) => same(x, i.productId, i.variant));
    return hit ? cur.map((x) => (x === hit ? { ...x, quantity: Math.min(20, x.quantity + i.quantity) } : x)) : [...cur, i];
  }), []);
  const setQty = useCallback((id: string, v: string | null, q: number) =>
    setItems((cur) => cur.map((x) => (same(x, id, v) ? { ...x, quantity: Math.max(1, Math.min(20, q)) } : x))), []);
  const remove = useCallback((id: string, v: string | null) => setItems((cur) => cur.filter((x) => !same(x, id, v))), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({ items, ready, count: items.reduce((n, i) => n + i.quantity, 0), add, setQty, remove, clear }),
    [items, ready, add, setQty, remove, clear],
  );
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error('useCart must be used inside CartProvider');
  return c;
}
