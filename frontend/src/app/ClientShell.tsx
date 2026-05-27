'use client';

import { usePathname } from 'next/navigation';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';

export default function ClientShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');
  const isAuth = pathname?.startsWith('/login') || pathname?.startsWith('/register');

  if (isAdmin) {
    // Admin panel: no header/footer, full screen
    return <>{children}</>;
  }

  return (
    <>
      {!isAuth && <Header />}
      <main className="flex-1 bg-slate-50">
        {children}
      </main>
      {!isAuth && <Footer />}
    </>
  );
}
