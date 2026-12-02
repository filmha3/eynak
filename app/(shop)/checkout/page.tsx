'use client';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useCart } from '@/components/CartProvider';
import { PriceDisplay } from '@/components/PriceDisplay';
import { getBrowserClient } from '@/lib/supabase/browser';
import { SHIPPING, isTehranCity, type ShipMethod } from '@/lib/shipping';
import { toEn, toFa } from '@/lib/format';
import type { Product } from '@/lib/types';

type P = Pick<Product, 'id' | 'name' | 'price' | 'stock'>;
type Errs = Partial<Record<'fullName' | 'phone' | 'province' | 'city' | 'address', string>>;

function validate(c: Record<string, string>): Errs {
  const e: Errs = {};
  if (c.fullName.length < 3) e.fullName = 'نام و نام خانوادگی را کامل وارد کنید.';
  if (!/^09\d{9}$/.test(c.phone)) e.phone = 'شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.';
  if (c.province.length < 2) e.province = 'استان را وارد کنید.';
  if (c.city.length < 2) e.city = 'شهر را وارد کنید.';
  if (c.address.length < 10) e.address = 'آدرس دقیق را وارد کنید (حداقل ۱۰ کاراکتر).';
  return e;
}

function F({ k, label, errs, children }: { k: keyof Errs; label: string; errs: Errs; children: React.ReactNode }) {
  return <label className={errs[k] ? 'field bad' : 'field'}><span>{label}</span>{children}{errs[k] && <small role="alert">{errs[k]}</small>}</label>;
}

export default function CheckoutPage() {
  const { items, ready } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [errs, setErrs] = useState<Errs>({});
  const [products, setProducts] = useState<Record<string, P>>({});
  const [city, setCity] = useState('');
  const [chosen, setChosen] = useState<ShipMethod>('post');
  const lock = useRef(false);
  const idsKey = useMemo(() => [...new Set(items.map((i) => i.productId))].sort().join(','), [items]);

  useEffect(() => {
    if (!idsKey) return;
    getBrowserClient().from('products').select('id,name,price,stock').in('id', idsKey.split(',')).eq('status', 'published')
      .then(({ data }) => { if (data) setProducts(Object.fromEntries((data as P[]).map((p) => [p.id, p]))); });
  }, [idsKey]);
  useEffect(() => {
    const back = (e: PageTransitionEvent) => { if (e.persisted) { lock.current = false; setBusy(false); } };
    window.addEventListener('pageshow', back);
    return () => window.removeEventListener('pageshow', back);
  }, []);

  if (!ready) return <p className="empty">در حال بارگذاری…</p>;
  if (!items.length) return <div className="empty"><p>سبد خرید خالی است.</p><br /><Link href="/" className="btn btn-primary">مشاهده محصولات</Link></div>;

  const lines = items.filter((i) => products[i.productId]);
  const subtotal = lines.reduce((s, i) => s + products[i.productId].price * i.quantity, 0);
  const courierOk = isTehranCity(city);
  const method: ShipMethod = courierOk ? chosen : 'post';
  const fee = SHIPPING[method].fee;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (lock.current) return;
    const f = new FormData(e.currentTarget);
    const get = (k: string) => toEn(String(f.get(k) ?? '')).trim();
    const customer = { fullName: get('fullName'), phone: get('phone'), province: get('province'), city: get('city'), address: String(f.get('address') ?? '').trim() };
    const v = validate(customer);
    setErrs(v);
    if (Object.keys(v).length) { setError(''); return; }
    lock.current = true; setError(''); setBusy(true);
    try {
      const res = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items, customer, shippingMethod: method }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.url) throw new Error(json.error || 'ثبت سفارش انجام نشد. دوباره تلاش کنید.');
      window.location.href = json.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطای ناشناخته');
      lock.current = false; setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="ship">
      <h1 className="h-page">اطلاعات ارسال</h1>
      <div className="ship-card">
        <F errs={errs} k="fullName" label="نام و نام خانوادگی"><input className="input" name="fullName" autoComplete="name" /></F>
        <F errs={errs} k="phone" label="شماره موبایل"><input className="input" name="phone" inputMode="numeric" autoComplete="tel" placeholder="۰۹۱۲۳۴۵۶۷۸۹" dir="ltr" style={{ textAlign: 'right' }} /></F>
        <div className="ship-row">
          <F errs={errs} k="province" label="استان"><input className="input" name="province" autoComplete="address-level1" /></F>
          <F errs={errs} k="city" label="شهر"><input className="input" name="city" autoComplete="address-level2" value={city} onChange={(e) => setCity(e.target.value)} /></F>
        </div>
        <F errs={errs} k="address" label="آدرس دقیق"><textarea className="input" name="address" autoComplete="street-address" /></F>
      </div>
      <div className="ship-card">
        <div className="ship-methods" role="radiogroup" aria-label="روش ارسال">
          {(Object.keys(SHIPPING) as ShipMethod[]).map((m) => {
            const off = m === 'courier' && !courierOk;
            return (
              <label key={m} className={`ship-method${method === m ? ' on' : ''}${off ? ' off' : ''}`}>
                <input type="radio" name="shippingMethod" checked={method === m} disabled={off} onChange={() => setChosen(m)} />
                <span>{SHIPPING[m].label}{off ? <small> (فقط شهر تهران)</small> : null}</span>
                <PriceDisplay value={SHIPPING[m].fee} />
              </label>
            );
          })}
        </div>
      </div>
      <div className="ship-card">
        {lines.map((i) => (
          <div className="ship-sum-line" key={i.productId + (i.variant ?? '')}>
            <span>{products[i.productId].name}{i.variant ? ` · ${i.variant}` : ''} × {toFa(i.quantity)}</span>
            <PriceDisplay value={products[i.productId].price * i.quantity} unit={false} />
          </div>
        ))}
        <div className="ship-sum-line"><span>هزینه ارسال ({SHIPPING[method].label})</span><PriceDisplay value={fee} /></div>
        <div className="ship-sum-line total"><span>مبلغ نهایی</span><PriceDisplay value={subtotal + fee} /></div>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn btn-primary btn-block" disabled={busy || !lines.length}>{busy ? 'در حال انتقال به درگاه…' : 'ادامه فرآیند خرید'}</button>
    </form>
  );
}
