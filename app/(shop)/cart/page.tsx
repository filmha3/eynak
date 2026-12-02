'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useCart } from '@/components/CartProvider';
import { PriceDisplay } from '@/components/PriceDisplay';
import { getBrowserClient } from '@/lib/supabase/browser';
import { SHIPPING_FEE } from '@/lib/config';
import { toFa } from '@/lib/format';
import type { Product } from '@/lib/types';

type P = Pick<Product, 'id' | 'name' | 'price' | 'stock' | 'images'>;

export default function CartPage() {
  const { items, ready, setQty, remove } = useCart();
  const [products, setProducts] = useState<Record<string, P>>({});
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const idsKey = useMemo(() => [...new Set(items.map((i) => i.productId))].sort().join(','), [items]);

  useEffect(() => {
    if (!ready) return;
    if (!idsKey) { setLoading(false); return; }
    getBrowserClient().from('products').select('id,name,price,stock,images').in('id', idsKey.split(',')).eq('status', 'published')
      .then(({ data, error }) => {
        if (error) setFailed(true);
        else setProducts(Object.fromEntries((data as P[]).map((p) => [p.id, p])));
        setLoading(false);
      });
  }, [ready, idsKey]);

  if (!ready || loading) return <p className="empty">در حال بارگذاری…</p>;
  if (failed) return <p className="empty">بارگذاری سبد خرید ممکن نشد. دوباره تلاش کنید.</p>;
  if (!items.length) return (
    <div className="empty"><p>سبد خرید خالی است.</p><br /><Link href="/" className="btn btn-primary">مشاهده محصولات</Link></div>
  );

  const valid = items.filter((i) => products[i.productId] && products[i.productId].stock > 0);
  const subtotal = valid.reduce((s, i) => s + products[i.productId].price * i.quantity, 0);
  const hasProblem = valid.length !== items.length || valid.some((i) => i.quantity > products[i.productId].stock);

  return (
    <div>
      <h1 className="h-page" style={{ margin: '12px 0' }}>سبد خرید</h1>
      {items.map((i) => {
        const p = products[i.productId];
        const key = i.productId + (i.variant ?? '');
        if (!p || p.stock <= 0) return (
          <div className="line" key={key}><div className="line-img img-empty" />
            <div><div>این محصول دیگر موجود نیست.</div><button className="link-btn" onClick={() => remove(i.productId, i.variant)}>حذف</button></div></div>
        );
        return (
          <div className="line" key={key}>
            <Link href={`/products/${p.id}`} className="line-img">{p.images[0] && <Image src={p.images[0]} alt={p.name} fill sizes="84px" />}</Link>
            <div>
              <div>{p.name}{i.variant ? <span className="muted"> · {i.variant}</span> : null}</div>
              <PriceDisplay value={p.price} />
              <div className="line-row">
                <div className="qty" style={{ marginTop: 0 }}>
                  <button type="button" onClick={() => setQty(i.productId, i.variant, i.quantity - 1)} aria-label="کم کردن">−</button>
                  <span>{toFa(i.quantity)}</span>
                  <button type="button" onClick={() => setQty(i.productId, i.variant, Math.min(p.stock, i.quantity + 1))} aria-label="زیاد کردن">+</button>
                </div>
                <button className="link-btn" onClick={() => remove(i.productId, i.variant)}>حذف</button>
              </div>
              {i.quantity > p.stock && <div className="error">موجودی فقط {toFa(p.stock)} عدد است.</div>}
            </div>
          </div>
        );
      })}
      <div className="summary">
        <div className="sum-row"><span>جمع کل</span><PriceDisplay value={subtotal} /></div>
        <div className="sum-row"><span>هزینه ارسال</span>{SHIPPING_FEE ? <PriceDisplay value={SHIPPING_FEE} /> : <span>رایگان</span>}</div>
        <div className="sum-row total"><span>مبلغ نهایی</span><PriceDisplay value={subtotal + SHIPPING_FEE} /></div>
      </div>
      {hasProblem && <p className="error">قبل از ادامه، موارد ناموجود را اصلاح یا حذف کنید.</p>}
      <div style={{ marginTop: 16 }}>
        {hasProblem ? <button className="btn btn-primary btn-block" disabled>ادامه خرید</button>
          : <Link href="/checkout" className="btn btn-primary btn-block">ادامه خرید</Link>}
      </div>
    </div>
  );
}
