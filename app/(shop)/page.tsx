import Image from 'next/image';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { ProductCard } from '@/components/ProductCard';
import { LensFigure } from '@/components/LensFigure';
import { STORE_NAME } from '@/lib/config';
import type { Product } from '@/lib/types';

export const revalidate = 60;

export default async function Home({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('products').select('id,name,price,images,category,featured,created_at')
    .eq('status', 'published').order('created_at', { ascending: false });

  if (error) return <div className="empty">مشکلی در بارگذاری محصولات پیش آمد. دوباره تلاش کنید.</div>;
  const all = (data ?? []) as Pick<Product, 'id' | 'name' | 'price' | 'images' | 'category' | 'featured'>[];
  const categories = [...new Set(all.map((p) => p.category).filter(Boolean))] as string[];
  const list = category ? all.filter((p) => p.category === category) : all;
  const hero = all.find((p) => p.images[0]);
  const fresh = all.slice(0, 6);
  const featured = all.filter((p) => p.featured);

  return (
    <>
      <section className={hero ? 'hero split' : 'hero'}>
        <div className="hero-copy">
          <LensFigure />
          <h1>{STORE_NAME}</h1>
          <p>عینک‌هایی ساده، سبک و ماندگار.</p>
          <a href="#all" className="btn btn-primary">دیدن عینک‌ها</a>
        </div>
        {hero && (
          <Link href={`/products/${hero.id}`} className="hero-img" aria-label={hero.name}>
            <Image src={hero.images[0]} alt={hero.name} fill priority sizes="(max-width: 800px) 100vw, 640px" />
          </Link>
        )}
      </section>

      {categories.length > 0 && (
        <nav className="chips" aria-label="دسته‌بندی">
          <Link href="/" className={!category ? 'chip on' : 'chip'}>همه</Link>
          {categories.map((c) => (
            <Link key={c} href={`/?category=${encodeURIComponent(c)}`} className={c === category ? 'chip on' : 'chip'}>{c}</Link>
          ))}
        </nav>
      )}

      {!category && fresh.length > 0 && (
        <section className="section"><h2 className="h-section">محصولات جدید</h2>
          <div className="grid">{fresh.map((p) => <ProductCard key={p.id} p={p} />)}</div></section>
      )}
      {!category && featured.length > 0 && (
        <section className="section"><h2 className="h-section">محصولات منتخب</h2>
          <div className="grid">{featured.map((p) => <ProductCard key={p.id} p={p} />)}</div></section>
      )}
      <section className="section" id="all"><h2 className="h-section">{category ?? 'همه محصولات'}</h2>
        {list.length ? <div className="grid">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          : <div className="empty">هنوز محصولی منتشر نشده است.</div>}
      </section>
    </>
  );
}
