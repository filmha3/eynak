'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useCart } from './CartProvider';
import { PriceDisplay } from './PriceDisplay';
import { toFa } from '@/lib/format';

type P = { id: string; price: number; stock: number; variants: string[] };

export function Purchase({ product }: { product: P }) {
  const router = useRouter();
  const { add, items, ready } = useCart();
  const [variant, setVariant] = useState<string | null>(product.variants[0] ?? null);
  const [qty, setQty] = useState(1);
  const [pulse, setPulse] = useState(false);
  const inStock = product.stock > 0;
  const max = Math.min(product.stock, 20);
  const inCart = ready && items.some((x) => x.productId === product.id && x.variant === variant);

  useEffect(() => {
    if (!pulse) return;
    const t = setTimeout(() => setPulse(false), 1400);
    return () => clearTimeout(t);
  }, [pulse]);

  function onClick() {
    if (!inStock) return;
    if (inCart) { router.push('/checkout'); return; }
    add({ productId: product.id, variant, quantity: qty });
    setPulse(true);
    if (typeof navigator !== 'undefined') navigator.vibrate?.(12);
  }

  const label = !inStock ? 'ناموجود' : inCart ? 'پرداخت' : 'افزودن به سبد خرید';
  return (
    <>
      {product.variants.length > 0 && (
        <>
          <div className="pdy-opt">رنگ: <b>{variant}</b></div>
          <div className="pdy-chips" role="radiogroup" aria-label="رنگ">
            {product.variants.map((v) => (
              <button key={v} type="button" role="radio" aria-checked={v === variant} className={v === variant ? 'pdy-chip on' : 'pdy-chip'} onClick={() => setVariant(v)}>{v}</button>
            ))}
          </div>
        </>
      )}
      {inStock && max > 1 && !inCart && (
        <>
          <div className="pdy-opt">تعداد</div>
          <div className="pdy-qty">
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="کم کردن">−</button>
            <span>{toFa(qty)}</span>
            <button type="button" onClick={() => setQty((q) => Math.min(max, q + 1))} aria-label="زیاد کردن">+</button>
          </div>
        </>
      )}
      <div className="pdy-bar">
        <div className="pdy-bar-in">
          {pulse ? <span className="pdy-bar-msg" role="status">✓ به سبد اضافه شد</span> : <PriceDisplay value={product.price * (inCart ? 1 : qty)} />}
          <button type="button" className={`pdy-cta${pulse ? ' pulse' : ''}${inCart ? ' paying' : ''}`} disabled={!inStock} onClick={onClick}>
            <span key={label} className="pdy-lbl">{label}</span>
          </button>
        </div>
      </div>
    </>
  );
}
