import Image from 'next/image';
import Link from 'next/link';
import { PriceDisplay } from './PriceDisplay';
import type { Product } from '@/lib/types';

export function ProductCard({ p }: { p: Pick<Product, 'id' | 'name' | 'price' | 'images'> }) {
  return (
    <Link href={`/products/${p.id}`} className="card">
      <div className="card-img">
        {p.images[0] && <Image src={p.images[0]} alt={p.name} fill sizes="(max-width: 700px) 50vw, 25vw" />}
      </div>
      <div className="card-name">{p.name}</div>
      <PriceDisplay value={p.price} />
    </Link>
  );
}
