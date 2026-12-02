import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createAdminClient } from '@/lib/supabase/admin';
import { requestPayment } from '@/lib/payment';
import { SHIPPING_FEE } from '@/lib/config';

const schema = z.object({
  items: z.array(z.object({
    productId: z.string().uuid(), variant: z.string().max(60).nullable(), quantity: z.number().int().min(1).max(20),
  })).min(1).max(30),
  customer: z.object({
    fullName: z.string().trim().min(3).max(100), phone: z.string().regex(/^09\d{9}$/),
    province: z.string().trim().min(2).max(60), city: z.string().trim().min(2).max(60),
    address: z.string().trim().min(10).max(500), shippingMethod: z.enum(['post', 'courier']).default('post'),
  }),
});

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'اطلاعات واردشده معتبر نیست. شماره موبایل و فیلدها را بررسی کنید.' }, { status: 400 });
  const { items, customer } = parsed.data;
  const isTehran = customer.city.replace(/[\s\u200c]/g, '').replace(/ي/g, 'ی').toLowerCase() === 'تهران' || customer.city.trim().toLowerCase() === 'tehran';
  if (customer.shippingMethod === 'courier' && !isTehran) customer.shippingMethod = 'post';
  const db = createAdminClient();

  const { data, error } = await db.rpc('create_order', {
    p_items: items.map((i) => ({ product_id: i.productId, variant: i.variant, quantity: i.quantity })),
    p_customer: customer, p_shipping: SHIPPING_FEE,
  });
  if (error) {
    const m = error.message ?? '';
    if (m.includes('OUT_OF_STOCK')) return NextResponse.json({ error: `موجودی «${m.split('OUT_OF_STOCK:')[1]?.trim() ?? 'یکی از محصولات'}» کافی نیست.` }, { status: 409 });
    if (m.includes('PRODUCT_UNAVAILABLE')) return NextResponse.json({ error: 'یکی از محصولات سبد دیگر در دسترس نیست.' }, { status: 409 });
    console.error('create_order failed', m);
    return NextResponse.json({ error: 'ثبت سفارش انجام نشد.' }, { status: 500 });
  }

  const order = data as { order_id: string; tracking_code: string; total: number };
  try {
    const site = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin;
    const pay = await requestPayment({ amount: order.total, code: order.tracking_code, mobile: customer.phone, callbackUrl: `${site}/api/payment/callback` });
    await db.from('orders').update({ authority: pay.authority }).eq('id', order.order_id);
    return NextResponse.json({ url: pay.url });
  } catch (e) {
    console.error('payment request failed', e);
    await db.from('orders').update({ payment_status: 'failed' }).eq('id', order.order_id);
    return NextResponse.json({ error: 'اتصال به درگاه پرداخت برقرار نشد. دوباره تلاش کنید.' }, { status: 502 });
  }
}
