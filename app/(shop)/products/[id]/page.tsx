import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Gallery } from '@/components/Gallery';
import { Purchase } from '@/components/Purchase';
import { PriceDisplay } from '@/components/PriceDisplay';
import { toFa } from '@/lib/format';
import type { Product } from '@/lib/types';

const UUID = /^[0-9a-f-]{36}$/i;

async function load(id: string) {
  if (!UUID.test(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase.from('products').select('*').eq('id', id).eq('status', 'published').maybeSingle();
  return data as Product | null;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = await load((await params).id);
  if (!p) return {};
  return { title: p.name, openGraph: { title: p.name, images: p.images[0] ? [p.images[0]] : [] } };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const p = await load((await params).id);
  if (!p) notFound();
  const stockText = p.stock <= 0 ? 'ناموجود' : p.stock <= 5 ? `تنها ${toFa(p.stock)} عدد باقی مانده` : 'موجود';
  return (
    <div className="pad-sticky">
      <div className="pdp">
        <Gallery images={p.images} name={p.name} />
        <div className="pdp-info">
          <h1>{p.name}</h1>
          <div className="pdp-price"><PriceDisplay value={p.price} /></div>
          <div className="stock">{stockText}</div>
          <Purchase product={{ id: p.id, price: p.price, stock: p.stock, variants: Array.isArray(p.variants) ? p.variants : [] }} />
        </div>
      </div>
    </div>
  );
}
