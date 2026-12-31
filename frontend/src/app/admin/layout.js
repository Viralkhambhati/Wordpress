'use client';

import Skeleton from '@/components/Skeleton';
import MobileNav from '@/components/MobileNav';
import { useAuth } from '@/context/AuthContext';
import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

export default function AdminLayout({ children }) {
  const { user, isAdmin, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (!loading && !isAdmin) router.push('/login');
  }, [loading, isAdmin, router]);
  if (loading || !user) return <Skeleton />;
  const links = [['', 'Dashboard'], ['/users', 'Users'], ['/services', 'Services'], ['/subscribers', 'Subscribers'], ['/templates', 'Templates'], ['/settings', 'Settings']];
  return (
    <div className="flex h-screen overflow-hidden">
      <aside className="hidden w-64 border-r bg-white md:block">
        <div className="p-6">
          <div className="font-bold text-xl text-black mb-6">Admin</div>
          <nav>
            {[
              { href: '/admin', label: 'Dashboard' },
              { href: '/admin/users', label: 'Users' },
              { href: '/admin/services', label: 'Services' },
              { href: '/admin/subscribers', label: 'Subscribers' },
              { href: '/admin/templates', label: 'Templates' },
              { href: '/admin/settings', label: 'Settings' },
            ].map((n) => (
              <div key={n.href} className={`px-4 py-2 text-sm rounded cursor-pointer ${pathname === n.href ? 'bg-black text-white font-medium' : 'text-black hover:bg-gray-100'}`} onClick={() => router.push(n.href)}>
                {n.label}
              </div>
            ))}
          </nav>
        </div>
      </aside>
      <div className="min-w-0 flex-1 overflow-y-auto bg-gray-50 p-4 md:p-8">
        <div className="mb-3">
          <MobileNav>{links.map(([path, label]) => <Link key={label} href={`/admin${path}`} className="block rounded px-4 py-2 text-sm">{label}</Link>)}</MobileNav>
        </div>
        {children}
      </div>
    </div>
  );
}
