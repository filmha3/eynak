export type ShipMethod = 'post' | 'courier';

/** Fees are integers in Toman. */
export const SHIPPING: Record<ShipMethod, { label: string; fee: number }> = {
  post: { label: 'ارسال با پست', fee: 150000 },
  courier: { label: 'پیک تهران', fee: 200000 },
};

const norm = (s: string) => s.replace(/ي/g, 'ی').replace(/ك/g, 'ک');
export const isTehranCity = (city: string) => norm(city).includes('تهران');
