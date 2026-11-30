'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useCart } from '@/components/CartProvider';
import { toEn } from '@/lib/format';

export default function CheckoutPage() {
  const { items, ready } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!ready) return <p className="empty">در حال بارگذاری…</p>;
  if (!items.length) return <div className="empty"><p>سبد خرید خالی است.</p><br /><Link href="/" className="btn btn-primary">مشاهده محصولات</Link></div>;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(''); setBusy(true);
    const f = new FormData(e.currentTarget);
    const get = (k: string) => toEn(String(f.get(k) ?? '')).trim();
    const customer = {
      fullName: String(f.get('fullName') ?? '').trim(), phone: get('phone'), province: String(f.get('province') ?? '').trim(),
      city: String(f.get('city') ?? '').trim(), address: String(f.get('address') ?? '').trim(), postalCode: get('postalCode'),
    };
    try {
      const res = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items, customer }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.url) throw new Error(json.error || 'ثبت سفارش انجام نشد. دوباره تلاش کنید.');
      window.location.href = json.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطای ناشناخته');
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} style={{ paddingTop: 12 }}>
      <h1 className="h-page" style={{ marginBottom: 16 }}>اطلاعات ارسال</h1>
      <label className="field"><span>نام و نام خانوادگی</span><input className="input" name="fullName" required minLength={3} autoComplete="name" /></label>
      <label className="field"><span>شماره موبایل</span><input className="input" name="phone" required inputMode="numeric" autoComplete="tel" placeholder="۰۹۱۲۳۴۵۶۷۸۹" pattern="[0-9۰-۹]{11}" /></label>
      <label className="field"><span>استان</span><input className="input" name="province" required autoComplete="address-level1" /></label>
      <label className="field"><span>شهر</span><input className="input" name="city" required autoComplete="address-level2" /></label>
      <label className="field"><span>آدرس کامل</span><textarea className="input" name="address" required minLength={10} autoComplete="street-address" /></label>
      <label className="field"><span>کد پستی</span><input className="input" name="postalCode" required inputMode="numeric" autoComplete="postal-code" pattern="[0-9۰-۹]{10}" /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'در حال انتقال به درگاه…' : 'ثبت سفارش و پرداخت'}</button>
    </form>
  );
}
