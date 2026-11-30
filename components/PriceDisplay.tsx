import { groupThousands, toFa } from '@/lib/format';

/** Single source of truth for every price on the site. `value` is an integer in Toman. */
export function PriceDisplay({ value, unit = true, className = '' }: { value: number; unit?: boolean; className?: string }) {
  const s = String(Math.max(0, Math.round(Number(value) || 0)));
  const head = s.length > 3 ? s.slice(0, -3) : '';
  const tail = s.length > 3 ? s.slice(-3) : s;
  return (
    <span className={`price ${className}`} dir="rtl">
      {head && <span>{toFa(groupThousands(head))}،</span>}
      <span className={head ? 'price-tail' : undefined}>{toFa(tail)}</span>
      {unit && <span className="price-unit"> تومان</span>}
    </span>
  );
}
