import Image from 'next/image';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { PriceDisplay } from '@/components/PriceDisplay';
import { toFa } from '@/lib/format';
import type { Product } from '@/lib/types';

const LABEL = { draft: 'پیش‌نویس', published: 'منتشرشده', archived: 'بایگانی' } as const;

export default async function AdminProducts() {
  const supabase = await createClient();
  const { data, error } = await supabase.from('products').select('id,name,price,stock,images,status').order('created_at', { ascending: false });
  if (error) return <p className="error">بارگذاری محصولات انجام نشد.</p>;
  const list = (data ?? []) as Pick<Product, 'id' | 'name' | 'price' | 'stock' | 'images' | 'status'>[];
  return (
    <div>
      <div className="row" style={{ border: 0 }}>
        <h1 className="h-page grow">محصولات</h1>
        <Link href="/admin/products/new" className="btn btn-primary">افزودن محصول</Link>
      </div>
      {list.length === 0 && <p className="empty">هنوز محصولی اضافه نکرده‌اید.</p>}
      {list.map((p) => (
        <Link href={`/admin/products/${p.id}`} className="row" key={p.id}>
          <div className="row-img">{p.images[0] && <Image src={p.images[0]} alt="" fill sizes="56px" />}</div>
          <div className="grow"><div>{p.name}</div><div className="muted" style={{ fontSize: '.85rem' }}>{LABEL[p.status]} · موجودی {toFa(p.stock)}</div></div>
          <PriceDisplay value={p.price} />
        </Link>
      ))}
    </div>
  );
}
