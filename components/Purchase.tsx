'use client';
import { useState } from 'react';
import { useCart } from './CartProvider';
import { PriceDisplay } from './PriceDisplay';
import { toFa } from '@/lib/format';

type P = { id: string; price: number; stock: number; variants: string[] };

export function Purchase({ product }: { product: P }) {
  const { add } = useCart();
  const [variant, setVariant] = useState<string | null>(product.variants[0] ?? null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const inStock = product.stock > 0;
  const max = Math.min(product.stock, 20);

  function onAdd() {
    add({ productId: product.id, variant, quantity: qty });
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  }

  return (
    <>
      {product.variants.length > 0 && (
        <div className="chips" style={{ padding: '18px 0 0', margin: 0 }} role="radiogroup">
          {product.variants.map((v) => (
            <button key={v} type="button" role="radio" aria-checked={v === variant} className={v === variant ? 'chip on' : 'chip'} onClick={() => setVariant(v)}>{v}</button>
          ))}
        </div>
      )}
      {inStock && max > 1 && (
        <div className="qty" aria-label="تعداد">
          <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="کم کردن">−</button>
          <span>{toFa(qty)}</span>
          <button type="button" onClick={() => setQty((q) => Math.min(max, q + 1))} aria-label="زیاد کردن">+</button>
        </div>
      )}
      <div className="sticky-bar">
        <div className="sticky-in">
          <PriceDisplay value={product.price * qty} />
          <button type="button" className="btn btn-primary" disabled={!inStock} onClick={onAdd}>
            {!inStock ? 'ناموجود' : added ? 'به سبد اضافه شد' : 'افزودن به سبد خرید'}
          </button>
        </div>
      </div>
    </>
  );
}
