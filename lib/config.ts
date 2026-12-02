export const STORE_NAME = process.env.NEXT_PUBLIC_STORE_NAME ?? 'عینک';
export const SHIPPING_FEE = Math.max(0, Number(process.env.NEXT_PUBLIC_SHIPPING_FEE ?? 150000) || 0);
