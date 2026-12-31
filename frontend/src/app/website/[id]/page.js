'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import DashboardShell from '@/components/DashboardShell';


const module = (href, label, description) => ({ href, label, description });

const ICONS = {
  Pages: 'M6 3h8l4 4v14H6zM14 3v4h4',
  Media: 'M4 4h16v16H4zM4 17l5-5 4 4 3-3 4 4M15 8h.01',
  Navigation: 'M4 6h16M4 12h16M4 18h16',
  'Navigation menus': 'M4 6h16M4 12h16M4 18h16',
  'Site Settings': 'M12 15a3 3 0 100-6 3 3 0 000 6zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1',
  'Header & Footer': 'M4 4h16v16H4zM4 9h16M4 15h16',
  'Headers / footers': 'M4 4h16v16H4zM4 9h16M4 15h16',
  'Global Styles': 'M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z',
  Preview: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM15 12a3 3 0 11-6 0 3 3 0 016 0z',
  Builder: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
};

function Icon({ name }) {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      <path d={ICONS[name]} />
    </svg>
  );
}

const tile = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-[#5048E5]';
const card = 'rounded-2xl border border-indigo-100 bg-white shadow-lg shadow-indigo-200/40';
const outline = 'inline-flex items-center gap-2 rounded-lg border border-indigo-100 bg-white px-4 py-2 text-sm font-medium text-[#5048E5] hover:bg-indigo-50';

export default function WebsitePage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-gray-500">Loading...</div>}>
      <WebsiteHome />
    </Suspense>
  );
}

function WebsiteHome() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const websiteId = params.id;
  const [website, setWebsite] = useState(null);
  const [counts, setCounts] = useState({ pages: 0, published: 0, media: 0, menus: 0, headers: 0, footers: 0 });
  const [error, setError] = useState('');
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;

    const load = async () => {
      try {
        const w = await api.websites.get(websiteId);
        if (!active) return;
        if (w.userId !== user.id && user.role !== 'admin') {
          router.replace('/dashboard');
          return;
        }
        setWebsite(w);
        const [p, m, nav, layouts] = await Promise.all([
          api.pages.list(websiteId),
          api.media.list(websiteId),
          api.navigation.list(websiteId),
          api.layouts.all(websiteId),
        ]);
        if (!active) return;
        setCounts({ pages: p.length, published: p.filter((x) => x.status === 'published').length, media: m.length, menus: nav.length, headers: layouts.headers.length, footers: layouts.footers.length });
      } catch (e) {
        if (!active) return;
        if (e.status === 401) {
          router.replace('/login');
          return;
        }
        if (e.status === 403 || e.status === 404) {
          router.replace('/dashboard');
          return;
        }
        setError(e.message);
      }
    };

    load();
    return () => { active = false; };
  }, [user, websiteId, router]);

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

const publishWebsite = async () => {
    if (!website) return;
    setPublishing(true);
    try {
      const next = website.status === 'published' ? 'draft' : 'published';
      const updated = await api.websites.update(websiteId, { status: next });
      setWebsite((w) => ({ ...w, ...updated, status: next }));
    } catch (e) {
      setError(e.message);
    } finally {
      setPublishing(false);
    }
  };

  if (loading) return <div className="p-8 text-sm text-gray-500">Loading...</div>;
  if (!user) return null;
  if (!website && !error) return <div className="p-8 text-sm text-gray-500">Loading...</div>;
  if (error) return <DashboardShell websiteId={websiteId}><p className="text-red-600">{error}</p></DashboardShell>;

  const modules = [
    module(`/pages/${websiteId}`, 'Pages', `${counts.pages} pages · ${counts.published} published`),
    module(`/media/${websiteId}`, 'Media', `${counts.media} uploaded images`),
    module(`/navigation/${websiteId}`, 'Navigation', `${counts.menus} menu${counts.menus === 1 ? '' : 's'}`),
    module(`/settings/${websiteId}`, 'Site Settings', 'Name, logo, favicon, homepage'),
    module(`/header-footer/${websiteId}`, 'Header & Footer', `${counts.headers} headers · ${counts.footers} footers`),
    module(`/global-styles/${websiteId}`, 'Global Styles', 'Colors and typography'),
  ];

  return (
    <DashboardShell websiteId={websiteId}>
      <div className="rounded-3xl bg-gradient-to-br from-[#C7D2FE] via-[#E9D5FF] to-[#BAE6FD] p-3 sm:p-6">
        <div className={`${card} mb-6 flex flex-wrap items-center justify-between gap-4 p-5`}>
          <div>
            <h1 className="text-2xl font-bold text-gray-950">{website.name}</h1>
            <p className="text-sm text-gray-500">/{website.slug} · {website.status} · {website.description || 'No description'}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {website?.status === 'published' && <a href={`/${website.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-black px-4 py-2 text-sm font-medium text-white shadow-md hover:bg-gray-700"><Icon name="Preview" />Preview site</a>}
            <button type="button" onClick={publishWebsite} disabled={publishing || !website} className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white shadow-md ${website?.status === 'published' ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'}`}>{publishing ? 'Working...' : website?.status === 'published' ? 'Unpublish' : 'Publish'}</button>
            <Link href={`/builder/${websiteId}`} className={outline}><Icon name="Builder" />Visual builder</Link>
          </div>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Pages', value: counts.pages, sub: `${counts.published} published` },
            { label: 'Media', value: counts.media, sub: 'images uploaded' },
            { label: 'Navigation menus', value: counts.menus, sub: 'linked to header' },
            { label: 'Headers / footers', value: `${counts.headers} / ${counts.footers}`, sub: 'reusable layouts' },
          ].map((c) => (
            <div key={c.label} className={`${card} p-5`}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-gray-500">{c.label}</p>
                <span className={tile}><Icon name={c.label} /></span>
              </div>
              <p className="mt-2 text-3xl font-bold text-gray-950">{c.value}</p>
              <p className="text-xs text-gray-500">{c.sub}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((m) => (
            <Link key={m.href} href={m.href} className={`${card} flex items-center gap-4 p-5 transition hover:-translate-y-1 hover:border-[#5048E5] motion-reduce:transform-none`}>
              <span className={tile}><Icon name={m.label} /></span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-gray-900">{m.label}</p>
                <p className="mt-0.5 text-sm text-gray-500">{m.description}</p>
              </div>
              <span aria-hidden="true" className="text-[#5048E5]">→</span>
            </Link>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <Link href={`/pages/${websiteId}`} className={outline}><Icon name="Pages" />Manage pages</Link>
          <Link href={`/navigation/${websiteId}`} className={outline}><Icon name="Navigation" />Edit navigation</Link>
          <Link href={`/settings/${websiteId}`} className={outline}><Icon name="Site Settings" />Edit settings</Link>
        </div>
      </div>
    </DashboardShell>
  );
}