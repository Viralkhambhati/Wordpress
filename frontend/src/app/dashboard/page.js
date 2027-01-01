'use client';
import { siteUrl } from '@/lib/site';
import Skeleton, { SkeletonList } from '@/components/Skeleton';
import MobileNav from '@/components/MobileNav';
import { LayoutDashboard, Home, Briefcase, Mail, Globe, CircleCheck, Pencil, Archive, PanelLeft, Plus } from 'lucide-react';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Button, Input } from '@/components/ui';

const nav = [
  { href: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} />, active: true },
  { href: '/', label: 'Home', icon: <Home size={18} /> },
  { href: '/services', label: 'Services', icon: <Briefcase size={18} /> },
  { href: '/contact', label: 'Contact', icon: <Mail size={18} /> },
];

const statusOf = (w) => String(w.status || 'draft').toLowerCase();
const action = 'rounded-lg border border-black px-3 py-1.5 text-xs font-medium text-black hover:bg-gray-100';

function Badge({ status }) {
  const color = 'border-gray-200 bg-gray-100 text-gray-700';
  return <span className={`rounded-full border px-3 py-0.5 text-xs font-medium capitalize ${color}`}>{status}</span>;
}

function WebsiteList({ title, subtitle, items, empty }) {
  return (
    <section className="rounded-2xl border border-black bg-white p-5 shadow-lg shadow-gray-200/40">
      <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
      <p className="text-sm text-gray-500">{subtitle}</p>
      {items.length === 0 ? (
        <p className="py-8 text-sm text-gray-500">{empty}</p>
      ) : (
        <ul className="mt-3 divide-y divide-gray-100">
          {items.map((w) => (
            <li key={w.id} className="py-3">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-gray-900">{w.name}</p>
                  <p className="truncate text-sm text-gray-500">
                    {siteUrl(w)}
                    {w.updatedAt && ` · ${new Date(w.updatedAt).toLocaleDateString('en-GB')}`}
                  </p>
                </div>
                <Badge status={statusOf(w)} />
              </div>
              <div className="mt-2 flex gap-2">
                <Link href={`/website/${w.id}`} className={action}>Manage</Link>
                <Link href={`/builder/${w.id}`} className={action}>Edit</Link>
                <a href={siteUrl(w)} target="_blank" rel="noopener noreferrer" className={action}>Preview</a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function Dashboard() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [websites, setWebsites] = useState([]);
  const [stats, setStats] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState('');
  const [sidebar, setSidebar] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const searchRef = useRef(null);

  useEffect(() => {
    if (!user) return;
    api.websites.list().then(setWebsites).finally(() => setLoaded(true));
    api.websites.stats().then(setStats);
  }, [user]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

  if (loading || !user) return <Skeleton />;

  const createWebsite = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    setCreateError('');
    try {
      const w = await api.websites.create({ name: newName.trim() });
      setWebsites((prev) => [w, ...prev]);
      setNewName('');
      setShowCreate(false);
      router.push(`/website/${w.id}`);
    } catch (e) { setCreateError(e.message); } finally { setCreating(false); }
  };

  const handleSignOut = async () => {
    await logout();
    router.push('/');
  };

  const q = query.trim().toLowerCase();
  const matches = websites
    .filter((w) => `${w.name} ${w.slug}`.toLowerCase().includes(q))
    .sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
  const name = user.name || user.email || 'User';

  const cards = [
    { label: 'Total websites', value: stats.total || websites.length, icon: <Globe size={18} /> },
    { label: 'Published', value: stats.published || 0, icon: <CircleCheck size={18} /> },
    { label: 'Drafts', value: stats.draft || 0, icon: <Pencil size={18} /> },
    { label: 'Archived', value: stats.archived || websites.filter((w) => statusOf(w) === 'archived').length, icon: <Archive size={18} /> },
  ];

  return (
    <div className="flex min-h-screen bg-white text-gray-900">
      {sidebar && (
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-black/10 bg-white/60 p-3 backdrop-blur md:flex">
          <Link href="/" className="px-2 py-3 text-2xl font-extrabold tracking-tight">CMS Builder.</Link>
          <nav className="mt-4 space-y-1">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.active ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${item.active ? 'bg-black font-medium text-white shadow-md shadow-gray-200' : 'text-gray-700 hover:bg-gray-100 hover:text-black'}`}
              >
                <span aria-hidden="true" className="w-4 text-center">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto flex items-center gap-3 p-2">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm uppercase text-black">{name.slice(0, 2)}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{name}</p>
              <button type="button" onClick={handleSignOut} className="text-xs text-gray-500 hover:text-gray-900">Sign out</button>
            </div>
          </div>
        </aside>
      )}

      <div className="min-w-0 flex-1">
        <header className="flex items-center gap-4 border-b border-black/10 bg-white/60 px-5 py-3 backdrop-blur">
          <button type="button" onClick={() => setSidebar((v) => !v)} aria-label="Toggle sidebar" className="hidden rounded p-1 text-lg hover:bg-gray-100 md:block"><PanelLeft size={18} /></button>
          <MobileNav>
            <nav className="space-y-1">
              {nav.map((item) => <Link key={item.href} href={item.href} className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${item.active ? 'bg-black text-white' : 'text-black hover:bg-gray-100'}`}>{item.icon}{item.label}</Link>)}
            </nav>
            <button type="button" onClick={handleSignOut} className="mt-4 px-3 py-2 text-sm text-gray-500">Sign out</button>
          </MobileNav>
          <span className="text-sm font-medium">Dashboard</span>
          <div className="ml-auto flex w-full max-w-xs items-center gap-2 rounded-lg border border-black bg-white px-3 py-1.5 focus-within:border-black focus-within:ring-4 focus-within:ring-gray-100">
            <input ref={searchRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search..." aria-label="Search websites" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
            <kbd className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-500">Ctrl K</kbd>
          </div>
        </header>

        <main className="p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">Welcome back, {name.split(' ')[0]}</h1>
              <p className="mt-1 text-gray-500">Here&apos;s what&apos;s happening with your websites.</p>
            </div>
            <button type="button" onClick={() => { setShowCreate((v) => !v); if (!showCreate) setTimeout(() => document.getElementById('create-website')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 0); }} className="rounded-xl bg-black px-4 py-2 text-sm font-medium text-white shadow-lg shadow-gray-300/50 hover:bg-gray-700"><Plus size={16} className="inline align-[-2px]" aria-hidden="true" /> Create Website</button>
          </div>

          {showCreate && (
            <div id="create-website" className="mt-6 rounded-2xl border border-black bg-white p-5 shadow-lg shadow-gray-200/40">
              <h2 className="text-lg font-semibold text-gray-900">Create a website</h2>
              <form onSubmit={createWebsite} className="mt-3 flex flex-wrap items-end gap-3">
                <Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Website name" required className="max-w-sm" />
                <Button type="submit" disabled={creating}>{creating ? 'Creating...' : 'Create website'}</Button>
              </form>
              {createError && <p className="mt-2 text-sm text-red-600">{createError}</p>}
            </div>
          )}

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((c) => (
              <div key={c.label} className="min-h-40 rounded-2xl border border-black bg-white p-5 shadow-lg shadow-gray-200/40">
                <div className="flex justify-between text-gray-500">
                  <p>{c.label}</p>
                  <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 text-black">{c.icon}</span>
                </div>
                <p className="mt-6 text-4xl font-bold">{c.value}</p>
              </div>
            ))}
          </div>

          {!loaded ? <SkeletonList rows={4} /> : <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <WebsiteList
              title="My Websites"
              subtitle="Latest edits across all websites"
              items={matches}
              empty={q ? 'No websites match your search.' : 'No websites yet. Create your first website.'}
            />
            <WebsiteList
              title="Published"
              subtitle="Websites that are live"
              items={matches.filter((w) => statusOf(w) === 'published')}
              empty="No published websites to show."
            />
          </div>}
        </main>
      </div>
    </div>
  );
}