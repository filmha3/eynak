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
  const stockText = p.stock <= 0 ? 'ناموجود' : p.stock <= 5 ? `تنها ${toFa(p.stock)} عدد باقی مانده` : `${toFa(p.stock)} عدد موجود`;
  const brand = (p.name.match(/[A-Za-z][A-Za-z0-9&'.\- ]*/)?.[0] ?? '').trim() || 'EYNAK';
  return (
    <div className="pdy">
      <Gallery images={p.images} name={p.name} />
      <section className="pdy-card">
        <div className="pdy-row">
          <span className="pdy-brand" dir="ltr">{brand}</span>
          <span className={p.stock > 0 && p.stock <= 5 ? 'pdy-pill low' : 'pdy-pill'}>{stockText}</span>
        </div>
        <h1 className="pdy-name">{p.name}</h1>
        <div className="pdy-price"><PriceDisplay value={p.price} /></div>
        <Purchase product={{ id: p.id, price: p.price, stock: p.stock, variants: Array.isArray(p.variants) ? p.variants : [] }} />
      </section>
    </div>
  );
}
