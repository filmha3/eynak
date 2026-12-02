'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useCart } from './CartProvider';
import { PriceDisplay } from './PriceDisplay';
import { toFa } from '@/lib/format';

type P = { id: string; price: number; stock: number; variants: string[] };

export function Purchase({ product, children }: { product: P; children: React.ReactNode }) {
  const router = useRouter();
  const { add, items, ready } = useCart();
  const [variant, setVariant] = useState<string | null>(product.variants[0] ?? null);
  const [qty, setQty] = useState(1);
  const [pulse, setPulse] = useState(false);
  const inStock = product.stock > 0;
  const max = Math.min(product.stock, 20);
  const inCart = ready && items.some((x) => x.productId === product.id && x.variant === variant);
  const showQty = inStock && max > 1 && !inCart;

  useEffect(() => {
    if (!pulse) return;
    const t = setTimeout(() => setPulse(false), 700);
    return () => clearTimeout(t);
  }, [pulse]);

  function onClick() {
    if (!inStock) return;
    if (inCart) { router.push('/checkout'); return; }
    add({ productId: product.id, variant, quantity: qty });
    setPulse(true);
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate?.(12);
  }

  const label = !inStock ? 'ناموجود' : inCart ? 'پرداخت' : 'افزودن به سبد خرید';
  return (
    <>
      <section className="pdx-card">
        {children}
        {(product.variants.length > 0 || showQty) && (
          <div className="pdx-opts">
            {product.variants.length > 0 && (
              <div className="pdx-chips" role="radiogroup">
                {product.variants.map((v) => (
                  <button key={v} type="button" role="radio" aria-checked={v === variant} className={v === variant ? 'pdx-chip on' : 'pdx-chip'} onClick={() => setVariant(v)}>{v}</button>
                ))}
              </div>
            )}
            {showQty && (
              <div className="pdx-qty" aria-label="تعداد">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="کم کردن">−</button>
                <span>{toFa(qty)}</span>
                <button type="button" onClick={() => setQty((q) => Math.min(max, q + 1))} aria-label="زیاد کردن">+</button>
              </div>
            )}
          </div>
        )}
      </section>
      <div className="pdx-bar">
        <PriceDisplay value={product.price * (inCart ? 1 : qty)} className="pdx-total-p" />
        <button type="button" className={`pdx-cta${pulse ? ' pulse' : ''}${inCart ? ' paying' : ''}`} disabled={!inStock} onClick={onClick}>
          <span key={label} className="pdx-lbl">{label}</span>
        </button>
      </div>
    </>
  );
}
