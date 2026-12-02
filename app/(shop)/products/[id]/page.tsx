import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Gallery } from '@/components/Gallery';
import { PdxChrome } from '@/components/PdxChrome';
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
    <div className="pdx">
      <PdxChrome />
      {p.images[0] && <div className="pdx-bg" aria-hidden><Image src={p.images[0]} alt="" fill sizes="120px" quality={30} /></div>}
      <div className="pdx-grid">
        <Gallery images={p.images} name={p.name} brand={brand} />
        <section className="pdx-card">
          <div className="pdx-row">
            <span className="pdx-brand-s" dir="ltr">{brand}</span>
            <span className={p.stock > 0 && p.stock <= 5 ? 'pdx-pill low' : 'pdx-pill'}>{stockText}</span>
          </div>
          <h1 className="pdx-name">{p.name}</h1>
          <dl className="pdx-info">
            <div><dt>دسته</dt><dd>{p.category || 'عینک آفتابی'}</dd></div>
            <div><dt>قیمت</dt><dd><PriceDisplay value={p.price} /></dd></div>
          </dl>
          <Purchase product={{ id: p.id, price: p.price, stock: p.stock, variants: Array.isArray(p.variants) ? p.variants : [] }} />
        </section>
      </div>
    </div>
  );
}
