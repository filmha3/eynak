import Link from 'next/link';
import { LogoutButton } from '@/components/admin/LogoutButton';

export const dynamic = 'force-dynamic';

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="container" style={{ paddingBottom: 60 }}>
      <nav className="admin-nav" aria-label="پنل مدیریت">
        <Link className="chip" href="/admin">داشبورد</Link>
        <Link className="chip" href="/admin/products">محصولات</Link>
        <Link className="chip" href="/admin/orders">سفارش‌ها</Link>
        <Link className="chip" href="/admin/inventory">موجودی</Link>
        <LogoutButton />
      </nav>
      {children}
    </div>
  );
}
