'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { getBrowserClient } from '@/lib/supabase/browser';

export default function AdminLogin() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError('');
    const f = new FormData(e.currentTarget);
    const { error } = await getBrowserClient().auth.signInWithPassword({ email: String(f.get('email')), password: String(f.get('password')) });
    if (error) { setError('ایمیل یا رمز عبور اشتباه است.'); setBusy(false); return; }
    router.replace('/admin'); router.refresh();
  }

  return (
    <main className="container" style={{ maxWidth: 420, paddingTop: 'calc(72px + env(safe-area-inset-top))' }}>
      <h1 className="h-page" style={{ marginBottom: 20 }}>ورود مدیر</h1>
      <form onSubmit={onSubmit}>
        <label className="field"><span>ایمیل</span><input className="input" type="email" name="email" required autoComplete="username" dir="ltr" /></label>
        <label className="field"><span>رمز عبور</span><input className="input" type="password" name="password" required autoComplete="current-password" dir="ltr" /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'در حال ورود…' : 'ورود'}</button>
      </form>
    </main>
  );
}
