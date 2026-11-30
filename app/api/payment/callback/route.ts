import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { verifyPayment } from '@/lib/payment';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? url.origin;
  const authority = url.searchParams.get('trackId');
  const status = url.searchParams.get('success');
  if (!authority) return NextResponse.redirect(`${site}/`);

  const db = createAdminClient();
  const { data: order } = await db.from('orders').select('id,tracking_code,total,payment_status').eq('authority', authority).maybeSingle();
  if (!order) return NextResponse.redirect(`${site}/`);
  const done = () => NextResponse.redirect(`${site}/order/${order.tracking_code}`);
  if (order.payment_status === 'paid') return done();

  const fail = async () => { await db.from('orders').update({ payment_status: 'failed' }).eq('id', order.id).eq('payment_status', 'pending'); return done(); };
  if (status !== '1') return fail();

  // Amount comes from our database, never from the callback URL.
  const v = await verifyPayment(order.total, authority);
  if (!v.ok) return fail();

  const { error } = await db.rpc('finalize_payment', { p_order: order.id, p_ref: v.refId ?? '' });
  if (error) {
    // Paid at the gateway but stock changed meanwhile: flag for manual review/refund.
    console.error('finalize_payment failed', error.message);
    await db.from('orders').update({ payment_status: 'review', ref_id: v.refId ?? null }).eq('id', order.id);
  }
  return done();
}
