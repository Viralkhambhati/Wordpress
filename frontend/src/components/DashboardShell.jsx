'use client';

import Skeleton from '@/components/Skeleton';
import MobileNav from '@/components/MobileNav';
import PublishSite from '@/components/PublishSite';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';

const sections = [
  {
    title: 'CONTENT',
    items: [
      { href: 'pages', label: 'Pages' },
      { href: 'media', label: 'Media' },
      { href: 'navigation', label: 'Navigation' },
    ],
  },
  {
    title: 'SETTINGS',
    items: [
      { href: 'settings', label: 'Site Settings' },
      { href: 'header-footer', label: 'Header & Footer' },
      { href: 'global-styles', label: 'Global Styles' },
    ],
  },
];

function SidebarNav({ websiteId }) {
  const pathname = usePathname();
  const linkFor = (key) => `/${key}/${websiteId}`;

  return (
    <>
      {sections.map((section) => (
        <div key={section.title} className="mt-5">
          <p className="px-2 text-xs font-semibold uppercase tracking-wider text-gray-400">{section.title}</p>
          <nav className="mt-1 space-y-0.5">
            {section.items.map((item) => {
              const href = linkFor(item.href);
              const current = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link key={item.href} href={href} className={`flex items-center gap-2 rounded-lg px-2 py-2 text-sm ${current ? 'bg-black font-medium text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      ))}
    </>
  );
}

export default function DashboardShell({ websiteId, children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [websites, setWebsites] = useState([]);

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    api.websites.list().then(setWebsites).catch(() => {});
  }, [user]);

  if (loading) return <Skeleton />;
  if (!user) return null;

  const active = websites.find((w) => String(w.id) === String(websiteId));
  const linkFor = (key) => `/${key}/${websiteId}`;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-gray-200 bg-white p-4 md:flex">
          <Link href="/dashboard" className="text-xl font-extrabold tracking-tight text-black">CMS Builder.</Link>
          <p className="mt-4 px-1 text-xs font-semibold uppercase tracking-wider text-gray-400">Website</p>
          <Link href={`/website/${websiteId}`} className="mt-1 rounded-lg px-2 py-2 hover:bg-gray-50">
            <p className="truncate text-sm font-medium text-gray-900">{active?.name || `Website ${websiteId}`}</p>
            <p className="truncate text-xs text-gray-500">/{active?.slug || websiteId}</p>
          </Link>

          <Suspense fallback={<div className="mt-5 space-y-2"><div className="h-4 w-24 rounded bg-gray-100" /></div>}>
            <SidebarNav websiteId={websiteId} />
          </Suspense>

          <div className="mt-auto space-y-2 pt-6">
            <a href={`/preview/${websiteId}`} target="_blank" rel="noopener noreferrer" className="flex w-full items-center justify-center rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
              Preview website
            </a>
            <Link href="/dashboard" className="flex w-full items-center justify-center rounded-lg px-3 py-2 text-sm text-gray-500 hover:bg-gray-100">
              Back to dashboard
            </Link>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3 border-b border-gray-200 bg-white px-4 py-3 md:hidden">
            <MobileNav>
              <Link href={`/website/${websiteId}`} className="mt-2 block truncate rounded-lg bg-black px-3 py-2 font-medium text-white">{active?.name || `Website ${websiteId}`}</Link>
              <Suspense fallback={null}><SidebarNav websiteId={websiteId} /></Suspense>
              <a href={`/preview/${websiteId}`} target="_blank" rel="noopener noreferrer" className="mt-4 block rounded-lg border px-3 py-2 text-sm">Preview website</a>
              <Link href="/dashboard" className="mt-2 block px-3 py-2 text-sm text-gray-500">Back to dashboard</Link>
            </MobileNav>
            <Link href="/dashboard" className="text-lg font-extrabold text-black">CMS.</Link>
            <select defaultValue={String(websiteId)} className="ml-auto rounded-md border border-black bg-black px-2 py-1 text-sm text-white" onChange={(e) => (window.location.href = `/website/${e.target.value}`)}>
              {websites.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>
          <main className="mx-auto max-w-6xl p-4 sm:p-6">{websiteId && <div className="mb-4 flex justify-end"><PublishSite websiteId={websiteId} /></div>}
        {children}</main>
        </div>
      </div>
    </div>
  );
}