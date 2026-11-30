'use client';
import { useState } from 'react';
import { getBrowserClient } from '@/lib/supabase/browser';
import { parseNumber } from '@/lib/format';

export function StockEditor({ id, stock }: { id: string; stock: number }) {
  const [val, setVal] = useState(String(stock));
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  async function save() {
    setState('saving');
    const { error } = await getBrowserClient().from('products').update({ stock: Math.max(0, parseNumber(val)) }).eq('id', id);
    setState(error ? 'error' : 'saved');
  }
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <input className="input" style={{ width: 84, minHeight: 44 }} inputMode="numeric" value={val} onChange={(e) => { setVal(e.target.value); setState('idle'); }} aria-label="موجودی" />
      <button className="btn btn-soft" style={{ minHeight: 44, padding: '0 16px' }} onClick={save} disabled={state === 'saving'}>
        {state === 'saved' ? 'ذخیره شد' : state === 'error' ? 'خطا' : 'ذخیره'}
      </button>
    </div>
  );
}
