'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCart } from './CartProvider';
import { toFa } from '@/lib/format';
import { STORE_NAME } from '@/lib/config';

export function Header() {
  const { count } = useCart();
  const router = useRouter();
  const isProduct = (usePathname() ?? '').startsWith('/products/');
  const cart = (
    <Link href="/cart" className="icon-btn" aria-label="سبد خرید">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M5 8h14l-1 11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
      {count > 0 && <span className="cart-count">{toFa(count)}</span>}
    </Link>
  );

  if (isProduct) {
    return (
      <header className="header">
        <div className="container header-in three">
          <button type="button" className="icon-btn" aria-label="بازگشت" onClick={() => (window.history.length > 1 ? router.back() : router.push('/'))}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m9 6 6 6-6 6" /></svg>
          </button>
          <Link href="/" className="logo">{STORE_NAME}</Link>
          {cart}
        </div>
      </header>
    );
  }
  return (
    <header className="header">
      <div className="container header-in">
        <Link href="/" className="logo">{STORE_NAME}</Link>
        {cart}
      </div>
    </header>
  );
}
