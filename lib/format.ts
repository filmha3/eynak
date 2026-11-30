const FA = '۰۱۲۳۴۵۶۷۸۹';
export const toFa = (v: string | number) => String(v).replace(/\d/g, (d) => FA[Number(d)]);
export const toEn = (s: string) =>
  s.replace(/[۰-۹]/g, (d) => String(FA.indexOf(d))).replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632));
export const parseNumber = (s: string) => Number(toEn(s).replace(/[،,\s]/g, '')) || 0;
export const groupThousands = (s: string) => s.replace(/\B(?=(\d{3})+(?!\d))/g, '،');

export const ORDER_STATUS: Record<string, string> = {
  new: 'جدید', paid: 'پرداخت‌شده', processing: 'در حال آماده‌سازی', shipped: 'ارسال‌شده',
  delivered: 'تحویل‌شده', cancelled: 'لغو‌شده', refunded: 'مرجوع‌شده',
};
export const PAYMENT_STATUS: Record<string, string> = {
  pending: 'در انتظار پرداخت', paid: 'پرداخت‌شده', failed: 'ناموفق', review: 'نیازمند بررسی',
};
