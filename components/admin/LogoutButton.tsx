'use client';
import { useRouter } from 'next/navigation';
import { getBrowserClient } from '@/lib/supabase/browser';

export function LogoutButton() {
  const router = useRouter();
  return (
    <button className="chip" type="button" onClick={async () => { await getBrowserClient().auth.signOut(); router.replace('/admin/login'); router.refresh(); }}>خروج</button>
  );
}
