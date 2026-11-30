'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { getBrowserClient } from '@/lib/supabase/browser';
import { PriceDisplay } from '@/components/PriceDisplay';
import { parseNumber, toFa } from '@/lib/format';
import type { Product } from '@/lib/types';

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const supabase = getBrowserClient();
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [price, setPrice] = useState(product ? String(product.price) : '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true); setError('');
    const urls: string[] = [];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/') || file.size > 8 * 1024 * 1024) { setError('فقط تصویر تا ۸ مگابایت مجاز است.'); continue; }
      const ext = (file.name.split('.').pop() ?? 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from('products').upload(path, file, { contentType: file.type });
      if (error) { setError('بارگذاری تصویر انجام نشد.'); continue; }
      urls.push(supabase.storage.from('products').getPublicUrl(path).data.publicUrl);
    }
    setImages((cur) => [...cur, ...urls]);
    setBusy(false);
  }

  async function save(e: React.FormEvent<HTMLFormElement>, statusOverride?: Product['status']) {
    e.preventDefault();
    setBusy(true); setError('');
    const f = new FormData(e.currentTarget);
    const row = {
      name: String(f.get('name') ?? '').trim(),
      price: parseNumber(String(f.get('price') ?? '')),
      stock: parseNumber(String(f.get('stock') ?? '')),
      category: String(f.get('category') ?? '').trim() || null,
      variants: String(f.get('variants') ?? '').split(/[،,]/).map((s) => s.trim()).filter(Boolean),
      status: statusOverride ?? (String(f.get('status')) as Product['status']),
      featured: f.get('featured') === 'on',
      images,
    };
    if (!row.name) { setError('نام محصول را وارد کنید.'); setBusy(false); return; }
    const q = product ? supabase.from('products').update(row).eq('id', product.id) : supabase.from('products').insert(row);
    const { error } = await q;
    if (error) { setError('ذخیره انجام نشد. دوباره تلاش کنید.'); setBusy(false); return; }
    router.replace('/admin/products'); router.refresh();
  }

  return (
    <form onSubmit={(e) => save(e)} style={{ paddingTop: 8 }}>
      <h1 className="h-page" style={{ marginBottom: 16 }}>{product ? 'ویرایش محصول' : 'افزودن محصول'}</h1>
      <div className="upload-grid">
        {images.map((src, i) => (
          <div className="upload-item" key={src}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`تصویر ${toFa(i + 1)}`} />
            <button type="button" aria-label="حذف تصویر" onClick={() => setImages((c) => c.filter((x) => x !== src))}>×</button>
          </div>
        ))}
      </div>
      <label className="btn btn-soft" style={{ marginBottom: 16 }}>
        افزودن تصویر
        <input type="file" accept="image/*" multiple hidden onChange={(e) => { upload(e.target.files); e.target.value = ''; }} />
      </label>
      <label className="field"><span>نام محصول</span><input className="input" name="name" required defaultValue={product?.name} /></label>
      <label className="field"><span>قیمت (تومان)</span>
        <input className="input" name="price" required inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} />
        <div style={{ marginTop: 6 }}><PriceDisplay value={parseNumber(price)} /></div>
      </label>
      <label className="field"><span>موجودی</span><input className="input" name="stock" required inputMode="numeric" defaultValue={product ? String(product.stock) : '0'} /></label>
      <label className="field"><span>دسته‌بندی (اختیاری)</span><input className="input" name="category" defaultValue={product?.category ?? ''} /></label>
      <label className="field"><span>مدل یا رنگ‌ها (اختیاری، با ویرگول جدا کنید)</span><input className="input" name="variants" defaultValue={product?.variants?.join('، ') ?? ''} /></label>
      <label className="field"><span>وضعیت</span>
        <select className="input" name="status" defaultValue={product?.status ?? 'published'}>
          <option value="published">منتشرشده</option><option value="draft">پیش‌نویس</option><option value="archived">بایگانی</option>
        </select>
      </label>
      <label className="field" style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <input type="checkbox" name="featured" defaultChecked={product?.featured} style={{ width: 22, height: 22 }} /><span style={{ margin: 0 }}>نمایش در محصولات منتخب</span>
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'کمی صبر کنید…' : 'ذخیره'}</button>
    </form>
  );
}
