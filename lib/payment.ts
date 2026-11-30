import 'server-only';

const MERCHANT = process.env.ZIBAL_MERCHANT_ID; // use "zibal" for sandbox testing
const BASE = 'https://gateway.zibal.ir/v1';
// Local test gateway: only when no merchant id AND not production.
const DEV_GATEWAY = !MERCHANT && process.env.NODE_ENV !== 'production';

async function post(path: string, body: unknown) {
  const res = await fetch(`${BASE}/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  return res.json().catch(() => null);
}

export async function requestPayment(p: { amount: number; code: string; mobile: string; callbackUrl: string }) {
  if (DEV_GATEWAY) {
    const id = 'DEV' + crypto.randomUUID().replace(/-/g, '');
    return { authority: id, url: `${p.callbackUrl}?trackId=${id}&success=1&status=2` };
  }
  if (!MERCHANT) throw new Error('GATEWAY_NOT_CONFIGURED');
  const json = await post('request', {
    merchant: MERCHANT, amount: p.amount * 10, callbackUrl: p.callbackUrl, orderId: p.code, mobile: p.mobile, description: `سفارش ${p.code}`,
  });
  if (json?.result !== 100 || !json.trackId) throw new Error('GATEWAY_REQUEST_FAILED');
  return { authority: String(json.trackId), url: `https://gateway.zibal.ir/start/${json.trackId}` };
}

export async function verifyPayment(amount: number, trackId: string): Promise<{ ok: boolean; refId?: string }> {
  if (DEV_GATEWAY && trackId.startsWith('DEV')) return { ok: true, refId: trackId };
  if (!MERCHANT) return { ok: false };
  const json = await post('verify', { merchant: MERCHANT, trackId: Number(trackId) });
  // 100 = verified now, 201 = already verified. Amount must match our own order total.
  const ok = (json?.result === 100 || json?.result === 201) && Number(json?.amount) === amount * 10;
  return ok ? { ok: true, refId: String(json.refNumber ?? trackId) } : { ok: false };
}
