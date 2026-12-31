'use client';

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
  if (loading || !user) return null;
  return (
    <div className="flex h-screen overflow-hidden">
      <aside className="w-64 border-r bg-white">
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
      <div className="flex-1 overflow-y-auto bg-gray-50 p-8">{children}</div>
    </div>
  );
}
