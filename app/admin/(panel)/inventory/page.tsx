import { createClient } from '@/lib/supabase/server';
import { StockEditor } from '@/components/admin/StockEditor';

export default async function Inventory() {
  const supabase = await createClient();
  const { data, error } = await supabase.from('products').select('id,name,stock').neq('status', 'archived').order('stock', { ascending: true });
  if (error) return <p className="error">بارگذاری موجودی انجام نشد.</p>;
  return (
    <div>
      <h1 className="h-page" style={{ marginBottom: 8 }}>موجودی</h1>
      {(data ?? []).length === 0 && <p className="empty">محصولی وجود ندارد.</p>}
      {(data ?? []).map((p) => (
        <div className="row" key={p.id}><div className="grow">{p.name}</div><StockEditor id={p.id} stock={p.stock} /></div>
      ))}
    </div>
  );
}
