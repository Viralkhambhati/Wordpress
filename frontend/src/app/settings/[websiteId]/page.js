'use client';
import Skeleton from '@/components/Skeleton';
import { Upload, PanelTop, Palette, ArrowRight } from 'lucide-react';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { ROOT_DOMAIN, siteUrl } from '@/lib/site';
import DashboardShell from '@/components/DashboardShell';
import { useToast } from '@/components/Toast';


const slugify = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const card = 'rounded-xl border border-black bg-white shadow-lg p-5';
const field = 'mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900';
const label = 'block text-sm font-medium text-gray-700';
const primary = 'rounded-lg bg-black px-4 py-2 text-sm font-medium text-white shadow-md hover:bg-gray-700 disabled:opacity-60';
const small = 'inline-flex cursor-pointer items-center gap-2 rounded-lg border border-black bg-white px-3 py-2 text-sm font-medium text-black hover:bg-gray-100';

export default function SiteSettingsPage() {
  return (
    <Suspense fallback={<Skeleton />}>
      <SiteSettings />
    </Suspense>
  );
}

function SiteSettings() {
  const { user } = useAuth();
  const params = useParams();
  const websiteId = params.websiteId;
  const toast = useToast();
  const [website, setWebsite] = useState(null);
  const [pages, setPages] = useState([]);
  const [form, setForm] = useState({ name: '', slug: '', publishMode: 'path', description: '', url: '' });
  const [homepageId, setHomepageId] = useState('');
  const [logo, setLogo] = useState('');
  const [favicon, setFavicon] = useState('');
  const [library, setLibrary] = useState(null);
  const [picking, setPicking] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = async () => {
    const [w, p] = await Promise.all([api.websites.get(websiteId), api.pages.list(websiteId)]);
    setWebsite(w);
    setPages(p);
    setForm({ name: w.name, slug: w.slug, publishMode: w.publishMode || 'path', description: w.description || '', url: w.url || '' });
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
        publishMode: form.publishMode,
        description: form.description,
        url: form.url,
      });
      setWebsite(updated);
      if (homepageId && pages.find((p) => p.isHomepage)?.id?.toString() !== homepageId) {
        await api.pages.update(homepageId, { isHomepage: true });
      }
      setNotice('Settings saved.');
      toast('Settings saved.', 'success');
      await load();
    } catch (e) { setError(e.message); } finally { setSaving(false); }
  };

  // logo and favicon always come from the media library
  const apply = async (type, url) => {
    const updated = await api.websites.updateSettings(websiteId, { [type]: url });
    if (type === 'logo') setLogo(updated.logo); else setFavicon(updated.favicon);
    setWebsite(updated);
    setNotice(`${type === 'logo' ? 'Logo' : 'Favicon'} updated.`);
  };

  const openLibrary = async (type) => {
    setError('');
    try {
      setLibrary((await api.media.list(websiteId)).filter((m) => m.mimeType.startsWith('image/')));
      setPicking(type);
    } catch (e) { setError(e.message); }
  };

  const choose = async (url) => {
    const type = picking;
    setPicking(null);
    try { await apply(type, url); } catch (e) { setError(e.message); }
  };

  const upload = async (e, type) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(type);
    setError('');
    try {
      const fd = new FormData();
      fd.append('websiteId', websiteId);
      fd.append('image', file);
      await apply(type, (await api.media.upload(fd)).url);
    } catch (e) { setError(e.message); } finally { setUploading(null); e.target.value = ''; }
  };

  if (!website) return (error ? <div className="p-8 text-sm text-gray-500">{error}</div> : <Skeleton />);

  const uploader = (type, title, src) => (
    <div className={`${card} p-5`}>
      <h2 className="mb-3 text-sm font-semibold text-gray-900">{title}</h2>
      <div className="mb-3 flex h-24 items-center justify-center rounded-xl border-2 border-dashed border-black bg-gray-100">
        {src
          ? <img src={src} alt={title} className={`object-contain ${type === 'logo' ? 'h-16 w-full p-2' : 'h-10 w-10'}`} />
          : <p className="text-sm text-gray-500">No {type} uploaded.</p>}
      </div>
      <label className={small}>
        <Upload size={16} className="inline align-[-2px]" aria-hidden="true" /> {uploading === type ? 'Uploading...' : `Upload ${type}`}
        <input type="file" accept="image/*" onChange={(e) => upload(e, type)} className="hidden" />
      </label>
      <button type="button" onClick={() => openLibrary(type)} className={`${small} mt-2`}>Select from media</button>
    </div>
  );

  return (
    <DashboardShell websiteId={websiteId}>
      <div className="rounded-xl border border-black bg-white p-3 sm:p-6">
        <div className={`${card} mb-6 flex flex-wrap items-center justify-between gap-3 p-5`}>
          <div>
            <h1 className="text-2xl font-bold text-gray-950">Site Settings</h1>
            <p className="text-sm text-gray-500">Manage your site identity, homepage and hosting fields.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href={`/header-footer/${websiteId}`} className={small}><PanelTop size={16} className="inline align-[-2px]" aria-hidden="true" /> Header & Footer</Link>
            <Link href={`/global-styles/${websiteId}`} className={small}><Palette size={16} className="inline align-[-2px]" aria-hidden="true" /> Global Styles</Link>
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
                <label className={label}>Website slug
                  <input className={field} required value={form.slug} onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })} />
                </label>
                <p className="mt-1 text-xs text-gray-500">Used in your published website address.</p>
              </div>
              <fieldset className="sm:col-span-2">
                <legend className={label}>Publish website as</legend>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  {[
                    ['path', 'Path', `${ROOT_DOMAIN || 'domain'}/${form.slug || 'your-site'}`],
                    ['subdomain', 'Subdomain', `${form.slug || 'your-site'}.${ROOT_DOMAIN || 'domain'}`],
                  ].map(([value, title, example]) => {
                    const disabled = value === 'subdomain' && !ROOT_DOMAIN;
                    return (
                      <label key={value} className={`flex gap-3 rounded-lg border p-3 ${form.publishMode === value ? 'border-black bg-gray-100' : 'border-gray-200'} ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}>
                        <input type="radio" name="publishMode" value={value} checked={form.publishMode === value} disabled={disabled} onChange={() => setForm({ ...form, publishMode: value })} />
                        <span className="min-w-0">
                          <span className="block text-sm font-medium text-gray-900">{title}</span>
                          <span className="block break-all text-xs text-gray-500">{example}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
                {!ROOT_DOMAIN && <p className="mt-2 text-xs text-gray-500">Subdomain publishing is not set up on this platform yet.</p>}
              </fieldset>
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
              <div className="flex flex-wrap items-center gap-3 border-t border-black pt-4 sm:col-span-2">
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
                <p className="break-all"><span className="text-gray-500">Address:</span> {siteUrl(website)}</p>
                <p><span className="text-gray-500">Homepage:</span> {pages.find((p) => String(p.id) === homepageId)?.title || '—'}</p>
                <p><span className="text-gray-500">Status:</span> {website.status}</p>
              </div>
              {website.status === 'published' && <a href={siteUrl(website)} target="_blank" rel="noopener noreferrer" className="mr-4 mt-3 inline-block text-sm font-medium text-black hover:underline">Open live website</a>}
              <a href={`/preview/${websiteId}`} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-medium text-black hover:underline">Open website preview <ArrowRight size={14} className="inline align-[-2px]" aria-hidden="true" /></a>
            </div>
          </div>
        </div>
      </div>
      {picking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div role="dialog" aria-modal="true" aria-label="Media library" className="max-h-[80vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-black bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Choose {picking} from media</h2>
              <button type="button" onClick={() => setPicking(null)} className={small}>Close</button>
            </div>
            {!library.length && <p className="text-sm">No images in the media library yet. Upload one first.</p>}
            <div className="grid grid-cols-3 gap-3">
              {library.map((m) => (
                <button key={m.id} type="button" onClick={() => choose(m.url)} className="rounded-lg border border-black p-2">
                  <img src={m.url} alt={m.originalName} className="h-24 w-full object-contain" />
                  <span className="block truncate text-xs">{m.originalName}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}