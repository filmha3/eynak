import { createClient } from '@/lib/supabase/server';
import { OrderCard } from '@/components/admin/OrderCard';
import type { Order } from '@/lib/types';

export default async function Orders() {
  const supabase = await createClient();
  const { data, error } = await supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }).limit(200);
  if (error) return <p className="error">بارگذاری سفارش‌ها انجام نشد.</p>;
  const orders = (data ?? []) as Order[];
  return (
    <div>
      <h1 className="h-page" style={{ marginBottom: 12 }}>سفارش‌ها</h1>
      {orders.length === 0 && <p className="empty">هنوز سفارشی ثبت نشده است.</p>}
      {orders.map((o) => <OrderCard key={o.id} order={o} />)}
    </div>
  );
}
