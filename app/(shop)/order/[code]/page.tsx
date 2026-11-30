import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createAdminClient } from '@/lib/supabase/admin';
import { ClearCart } from '@/components/ClearCart';
import { PriceDisplay } from '@/components/PriceDisplay';
import { ORDER_STATUS, PAYMENT_STATUS, toFa } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'پیگیری سفارش', robots: { index: false } };

export default async function OrderPage({ params }: { params: Promise<{ code: string }> }) {
  const code = (await params).code.toUpperCase();
  if (!/^[A-F0-9]{10}$/.test(code)) notFound();
  // Server-side lookup by unguessable code. Address and phone are never exposed here.
  const db = createAdminClient();
  const { data: o } = await db.from('orders')
    .select('tracking_code,total,payment_status,order_status,order_items(name,variant,quantity)').eq('tracking_code', code).maybeSingle();
  if (!o) notFound();
  const paid = o.payment_status === 'paid';
  return (
    <div style={{ paddingTop: 12 }}>
      {paid && <ClearCart />}
      <h1 className="h-page">{paid ? 'سفارش شما ثبت شد' : 'وضعیت سفارش'}</h1>
      <div className="panel">
        <div className="muted">کد پیگیری</div>
        <div className="code">{code}</div>
        <div className="sum-row" style={{ marginTop: 12 }}><span>وضعیت پرداخت</span><span>{PAYMENT_STATUS[o.payment_status] ?? o.payment_status}</span></div>
        <div className="sum-row"><span>وضعیت سفارش</span><span>{ORDER_STATUS[o.order_status] ?? o.order_status}</span></div>
        <div className="sum-row total"><span>مبلغ</span><PriceDisplay value={o.total} /></div>
      </div>
      <div className="panel">
        {(o.order_items as { name: string; variant: string | null; quantity: number }[]).map((i, n) => (
          <div className="sum-row" key={n}><span>{i.name}{i.variant ? ` · ${i.variant}` : ''}</span><span>{toFa(i.quantity)}×</span></div>
        ))}
      </div>
      {!paid && o.payment_status !== 'review' && <p className="error">پرداخت انجام نشد. اگر مبلغی کسر شده، تا ۷۲ ساعت به حساب شما بازمی‌گردد.</p>}
    </div>
  );
}
