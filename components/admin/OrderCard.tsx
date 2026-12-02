'use client';
import { useState } from 'react';
import { getBrowserClient } from '@/lib/supabase/browser';
import { PriceDisplay } from '@/components/PriceDisplay';
import { ORDER_STATUS, PAYMENT_STATUS, toFa } from '@/lib/format';
import type { Order } from '@/lib/types';

export function OrderCard({ order }: { order: Order }) {
  const [status, setStatus] = useState(order.order_status);
  const [err, setErr] = useState('');
  async function change(next: string) {
    const prev = status; setStatus(next); setErr('');
    const { error } = await getBrowserClient().from('orders').update({ order_status: next }).eq('id', order.id);
    if (error) { setStatus(prev); setErr('تغییر وضعیت انجام نشد.'); }
  }
  return (
    <details className="order">
      <summary>
        <span><b dir="ltr">{order.tracking_code}</b><br /><span className="muted">{order.customer_name} · {PAYMENT_STATUS[order.payment_status] ?? order.payment_status}</span></span>
        <PriceDisplay value={order.total} />
      </summary>
      <div className="order-body">
        <p>{order.customer_name} — <span dir="ltr">{toFa(order.phone)}</span></p>
        <p className="muted">{order.province}، {order.city}، {order.address}</p>
        <p className="muted">روش ارسال: {order.shipping_method === 'courier' ? 'پیک (تهران)' : 'استاندارد'}</p>
        <div style={{ margin: '12px 0' }}>
          {order.order_items.map((i) => (
            <div className="sum-row" key={i.id}><span>{i.name}{i.variant ? ` · ${i.variant}` : ''} × {toFa(i.quantity)}</span><PriceDisplay value={i.unit_price * i.quantity} /></div>
          ))}
          <div className="sum-row"><span>هزینه ارسال</span><PriceDisplay value={order.shipping} /></div>
        </div>
        <label className="field"><span>وضعیت سفارش</span>
          <select className="input" value={status} onChange={(e) => change(e.target.value)}>
            {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        {err && <p className="error">{err}</p>}
      </div>
    </details>
  );
}
