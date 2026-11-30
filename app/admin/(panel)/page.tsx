import { createClient } from '@/lib/supabase/server';
import { PriceDisplay } from '@/components/PriceDisplay';
import { toFa } from '@/lib/format';

export default async function Dashboard() {
  const supabase = await createClient();
  const { data, error } = await supabase.from('orders').select('total,payment_status,order_status,paid_at');
  if (error) return <p className="error">بارگذاری آمار انجام نشد.</p>;
  const orders = data ?? [];
  const now = new Date();
  const startDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const paid = orders.filter((o) => o.payment_status === 'paid' && o.paid_at);
  const sum = (from: number) => paid.filter((o) => new Date(o.paid_at!).getTime() >= from).reduce((s, o) => s + o.total, 0);
  return (
    <div>
      <h1 className="h-page" style={{ marginBottom: 16 }}>داشبورد</h1>
      <div className="stats">
        <div className="stat"><span className="muted">کل سفارش‌ها</span><b>{toFa(orders.length)}</b></div>
        <div className="stat"><span className="muted">فروش امروز</span><b><PriceDisplay value={sum(startDay)} /></b></div>
        <div className="stat"><span className="muted">فروش ماه</span><b><PriceDisplay value={sum(startMonth)} /></b></div>
        <div className="stat"><span className="muted">سفارش جدید (پرداخت‌شده)</span><b>{toFa(orders.filter((o) => o.order_status === 'paid').length)}</b></div>
        <div className="stat"><span className="muted">در انتظار پرداخت</span><b>{toFa(orders.filter((o) => o.payment_status === 'pending').length)}</b></div>
      </div>
    </div>
  );
}
