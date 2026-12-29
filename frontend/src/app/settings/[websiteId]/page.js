'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import DashboardShell from '@/components/DashboardShell';


const slugify = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const card = 'rounded-2xl border border-indigo-100 bg-white shadow-lg shadow-indigo-200/40';
const field = 'mt-1 w-full rounded-xl border border-gray-200 bg-slate-50 px-4 py-2.5 text-sm text-gray-900 outline-none focus:border-[#5048E5] focus:bg-white focus:ring-4 focus:ring-indigo-100';
const label = 'block text-sm font-medium text-gray-700';
const primary = 'rounded-lg bg-[#5048E5] px-4 py-2 text-sm font-medium text-white shadow-md shadow-indigo-300/50 hover:bg-[#4038C9] disabled:opacity-60';
const small = 'inline-flex cursor-pointer items-center gap-2 rounded-lg border border-indigo-100 bg-white px-3 py-2 text-sm font-medium text-[#5048E5] hover:bg-indigo-50';

export default function SiteSettingsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-gray-500">Loading...</div>}>
      <SiteSettings />
    </Suspense>
  );
}

function SiteSettings() {
  const { user } = useAuth();
  const params = useParams();
  const websiteId = params.websiteId;
  const [website, setWebsite] = useState(null);
  const [pages, setPages] = useState([]);
  const [form, setForm] = useState({ name: '', slug: '', description: '', url: '' });
  const [homepageId, setHomepageId] = useState('');
  const [logo, setLogo] = useState('');
  const [favicon, setFavicon] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = async () => {
    const [w, p] = await Promise.all([api.websites.get(websiteId), api.pages.list(websiteId)]);
    setWebsite(w);
    setPages(p);
    setForm({ name: w.name, slug: w.slug, description: w.description || '', url: w.url || '' });
    setHomepageId(String(p.find((x) => x.isHomepage)?.id || p[0]?.id || ''));
    setLogo(w.logo || '');
    setFavicon(w.favicon || '');
  };

  useEffect(() => {
    if (!user) return;
    load().catch((e) => setError(e.message));
  }, [user, websiteId]);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const updated = await api.websites.updateSettings(websiteId, {
        name: form.name,
        slug: form.slug || slugify(form.name),
        description: form.description,
        url: form.url,
      });
      setWebsite(updated);
      if (homepageId && pages.find((p) => p.isHomepage)?.id?.toString() !== homepageId) {
        await api.pages.update(homepageId, { isHomepage: true });
      }
      setNotice('Settings saved.');
      await load();
    } catch (e) { setError(e.message); } finally { setSaving(false); }
  };

  const upload = async (e, type) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(type);
    setError('');
    try {
      const fd = new FormData();
      fd.append('image', file);
      const updated = type === 'logo' ? await api.websites.uploadLogo(websiteId, fd) : await api.websites.uploadFavicon(websiteId, fd);
      if (type === 'logo') setLogo(updated.logo); else setFavicon(updated.favicon);
      setWebsite(updated);
      setNotice(`${type === 'logo' ? 'Logo' : 'Favicon'} updated.`);
    } catch (e) { setError(e.message); } finally { setUploading(null); e.target.value = ''; }
  };

  if (!website) return <div className="p-8 text-sm text-gray-500">{error || 'Loading...'}</div>;

  const uploader = (type, title, src) => (
    <div className={`${card} p-5`}>
      <h2 className="mb-3 text-sm font-semibold text-gray-900">{title}</h2>
      <div className="mb-3 flex h-24 items-center justify-center rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50/50">
        {src
          ? <img src={src} alt={title} className={`object-contain ${type === 'logo' ? 'h-16 w-full p-2' : 'h-10 w-10'}`} />
          : <p className="text-sm text-gray-500">No {type} uploaded.</p>}
      </div>
      <label className={small}>
        ⬆ {uploading === type ? 'Uploading...' : `Upload ${type}`}
        <input type="file" accept="image/*" onChange={(e) => upload(e, type)} className="hidden" />
      </label>
    </div>
  );

  return (
    <DashboardShell websiteId={websiteId}>
      <div className="rounded-3xl bg-gradient-to-br from-[#C7D2FE] via-[#E9D5FF] to-[#BAE6FD] p-3 sm:p-6">
        <div className={`${card} mb-6 flex flex-wrap items-center justify-between gap-3 p-5`}>
          <div>
            <h1 className="text-2xl font-bold text-gray-950">Site Settings</h1>
            <p className="text-sm text-gray-500">Manage your site identity, homepage and hosting fields.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href={`/header-footer/${websiteId}`} className={small}>⬒ Header & Footer</Link>
            <Link href={`/global-styles/${websiteId}`} className={small}>🎨 Global Styles</Link>
            <a href={`/preview/${websiteId}`} target="_blank" rel="noopener noreferrer" className={primary}>Preview</a>
          </div>
        </div>

        {error && <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        {notice && <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</div>}

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className={`${card} self-start p-6`}>
            <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
              <label className={label}>Website name
                <input className={field} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </label>
              <div>
                <label className={label}>Subdomain / slug
                  <input className={field} required value={form.slug} onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })} />
                </label>
                <p className="mt-1 text-xs text-gray-500">Used for future subdomain hosting: {form.slug || 'your-site'}.domain</p>
              </div>
              <label className={`${label} sm:col-span-2`}>Website description
                <textarea className={field} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} placeholder="Describe your website" />
              </label>
              <label className={label}>Website URL
                <input className={field} value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://example.com or subdomain" />
              </label>
              <label className={label}>Homepage
                <select value={homepageId} onChange={(e) => setHomepageId(e.target.value)} className={field}>
                  {pages.length === 0 && <option value="">No pages yet</option>}
                  {pages.map((p) => <option key={p.id} value={p.id}>{p.title} (/{p.slug}) — {p.status}</option>)}
                </select>
              </label>
              <div className="flex flex-wrap items-center gap-3 border-t border-indigo-100 pt-4 sm:col-span-2">
                <button type="submit" disabled={saving} className={primary}>{saving ? 'Saving...' : 'Save settings'}</button>
                <span className="text-xs text-gray-500">{pages.filter((p) => p.status === 'published').length} published / {pages.length} pages</span>
              </div>
            </form>
          </div>

          <div className="space-y-4">
            {uploader('logo', 'Website logo', logo)}
            {uploader('favicon', 'Favicon', favicon)}
            <div className={`${card} p-5`}>
              <h2 className="mb-2 text-sm font-semibold text-gray-900">Preview</h2>
              <div className="space-y-1 text-sm text-gray-700">
                <p><span className="text-gray-500">Slug:</span> /{website.slug}</p>
                <p><span className="text-gray-500">Homepage:</span> {pages.find((p) => String(p.id) === homepageId)?.title || '—'}</p>
                <p><span className="text-gray-500">Status:</span> {website.status}</p>
              </div>
              <a href={`/preview/${websiteId}`} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-medium text-[#5048E5] hover:underline">Open website preview →</a>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}