import { Header } from '@/components/Header';
import { STORE_NAME } from '@/lib/config';
import { toFa } from '@/lib/format';

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="page container">{children}</main>
      <footer className="footer">{STORE_NAME} · {toFa(new Date().getFullYear() - 621)}</footer>
    </>
  );
}
