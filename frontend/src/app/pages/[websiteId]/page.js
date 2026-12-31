'use client';

import { SkeletonList } from '@/components/Skeleton';
import Skeleton from '@/components/Skeleton';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { useDialog } from '@/components/Dialog';
import DashboardShell from '@/components/DashboardShell';
import { useToast } from '@/components/Toast';


const slugify = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const emptyForm = () => ({ id: null, title: '', slug: '', status: 'draft', seoTitle: '', seoDescription: '', isHomepage: false });

const ICONS = {
  plus: 'M12 5v14M5 12h14',
  page: 'M6 3h8l4 4v14H6zM14 3v4h4',
  builder: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  preview: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM15 12a3 3 0 11-6 0 3 3 0 016 0z',
  edit: 'M4 20h16M6 16l10-10 3 3L9 19H6z',
  copy: 'M8 8h12v12H8zM16 8V4H4v12h4',
  home: 'M3 11l9-8 9 8M5 10v10h14V10',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14',
};

function Icon({ name, size = 15 }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      <path d={ICONS[name]} />
    </svg>
  );
}

const card = 'rounded-xl border border-black bg-white shadow-lg p-5';
const field = 'w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900';
const primary = 'inline-flex items-center gap-2 rounded-lg bg-black px-4 py-2 text-sm font-medium text-white shadow-md hover:bg-gray-700 disabled:opacity-60';
const small = 'inline-flex items-center gap-2 rounded-lg border border-black bg-white px-3 py-1.5 text-xs font-medium text-black hover:bg-gray-100';

export default function PagesPage() {
  return (
    <Suspense fallback={<Skeleton />}>
      <Pages />
    </Suspense>
  );
}

function Pages() {
  const { user, loading } = useAuth();
  const params = useParams();
  const websiteId = params.websiteId;
  const toast = useToast();
  const [pages, setPages] = useState(null);
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => setPages(await api.pages.list(websiteId));

  useEffect(() => {
    if (!user) return;
    load().catch((e) => setError(e.message));
  }, [user, websiteId]);

  const openNew = () => { setError(''); setNotice(''); setForm({ ...emptyForm() }); };
  const openEdit = (p) => {
    setError('');
    setNotice('');
    setForm({
      id: p.id,
      title: p.title,
      slug: p.slug,
      status: p.status,
      seoTitle: p.seoTitle || '',
      seoDescription: p.seoDescription || '',
      isHomepage: !!p.isHomepage,
    });
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        title: form.title,
        slug: form.slug || slugify(form.title),
        status: form.status,
        seoTitle: form.seoTitle,
        seoDescription: form.seoDescription,
      };
      if (form.id) {
        await api.pages.update(form.id, payload);
        if (form.isHomepage) await api.pages.update(form.id, { isHomepage: true });
      } else {
        await api.pages.create({ websiteId, ...payload });
      }
      setForm(null);
      setNotice('Page saved.');
      toast('Page saved.', 'success');
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const duplicate = async (p) => {
    setError('');
    try {
      await api.pages.duplicate(p.id);
      setNotice('Page duplicated as a draft.');
      await load();
    } catch (e) { setError(e.message); }
  };

  const setHome = async (p) => {
    setError('');
    try {
      await api.pages.update(p.id, { isHomepage: true });
      setNotice('Homepage updated.');
      await load();
    } catch (e) { setError(e.message); }
  };

  const dialog = useDialog();
  const remove = async (p) => {
    if (!(await dialog.confirm({ title: 'Confirm delete', message: `Delete "${p.title}"? Related navigation items will be removed from menus automatically on save.`, ok: 'Delete', danger: true }))) return;
    setError('');
    try {
      if (p.isHomepage) {
        const next = pages.find((x) => x.id !== p.id && x.status === 'published') || pages.find((x) => x.id !== p.id);
        if (next) await api.pages.update(next.id, { isHomepage: true });
      }
      await api.pages.remove(p.id);
      setNotice('Page deleted.');
      await load();
    } catch (e) { setError(e.message); }
  };

  return (
    <DashboardShell websiteId={websiteId}>
      <div className="rounded-xl border border-black bg-white p-3 sm:p-6">
        <div className={`${card} mb-6 flex flex-wrap items-center justify-between gap-3 p-5`}>
          <div>
            <h1 className="text-2xl font-bold text-gray-950">Pages</h1>
            <p className="text-sm text-gray-500">Create, edit, publish and organize pages for this website.</p>
          </div>
          <button type="button" onClick={openNew} className={primary}><Icon name="plus" />New page</button>
        </div>

        {error && <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        {notice && <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</div>}

        {form && (
          <div className={`${card} mb-6 p-5`}>
            <h2 className="mb-4 text-lg font-semibold text-gray-900">{form.id ? 'Edit page' : 'New page'}</h2>
            <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Title</label>
                <input className={field} required value={form.title} onChange={(e) => {
                  const title = e.target.value;
                  setForm((f) => ({ ...f, title, slug: f.id ? f.slug : slugify(title) || 'page' }));
                }} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">URL slug</label>
                <input className={field} required value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: slugify(e.target.value) }))} />
                <p className="mt-1 text-xs text-gray-500">/{(form.slug || slugify(form.title) || 'page')} — must be unique per website.</p>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Status</label>
                <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} className={field}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
              <div className="flex items-end gap-2">
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input type="checkbox" className="accent-[#5048E5]" checked={form.isHomepage} onChange={(e) => setForm((f) => ({ ...f, isHomepage: e.target.checked }))} />
                  Set as homepage
                </label>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium text-gray-700">SEO title</label>
                <input className={field} value={form.seoTitle} onChange={(e) => setForm((f) => ({ ...f, seoTitle: e.target.value }))} placeholder="Title for search engines" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium text-gray-700">SEO description</label>
                <textarea value={form.seoDescription} onChange={(e) => setForm((f) => ({ ...f, seoDescription: e.target.value }))} rows={2} className={field} placeholder="Description for search results" />
              </div>
              <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
                <button type="submit" disabled={saving} className={primary}>{saving ? 'Saving...' : form.id ? 'Save changes' : 'Create page'}</button>
                <button type="button" onClick={() => setForm(null)} className={small}>Cancel</button>
                {form.id && (
                  <Link href={`/builder/${websiteId}?page=${form.id}`} className="inline-flex items-center gap-2 rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-700">
                    <Icon name="builder" />Open in Visual Builder
                  </Link>
                )}
              </div>
            </form>
          </div>
        )}

        {!pages ? (error ? null : <SkeletonList rows={4} />) : pages.length === 0 ? (
          <div className={`${card} p-10 text-center`}>
            <p className="text-gray-600">No pages yet. Create your first page to get started.</p>
            <button type="button" onClick={openNew} className={`${primary} mt-4`}><Icon name="plus" />New page</button>
          </div>
        ) : (
          <div className="space-y-3">
            {pages.map((p) => (
              <div key={p.id} className={`${card} flex flex-wrap items-center justify-between gap-3 p-4`}>
                <div className="flex min-w-0 items-center gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-black"><Icon name={p.isHomepage ? 'home' : 'page'} size={20} /></span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-gray-900">{p.title}</h3>
                      <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${p.status === 'published' ? 'border-black bg-black text-white' : 'border-gray-200 bg-gray-100 text-gray-700'}`}>{p.status}</span>
                      {p.isHomepage && <span className="rounded-full border border-black px-2 py-0.5 text-xs font-medium text-black">Homepage</span>}
                    </div>
                    <p className="mt-1 truncate text-sm text-gray-500">/{(p.slug || 'home')}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link href={`/builder/${websiteId}?page=${p.id}`} className={small}><Icon name="builder" />Builder</Link>
                  <a href={`/preview/${p.websiteId || websiteId}/${p.slug}`} target="_blank" rel="noopener noreferrer" className={small}><Icon name="preview" />Preview</a>
                  <button type="button" onClick={() => openEdit(p)} className={small}><Icon name="edit" />Edit</button>
                  <button type="button" onClick={() => duplicate(p)} className={small}><Icon name="copy" />Duplicate</button>
                  {!p.isHomepage && <button type="button" onClick={() => setHome(p)} className={small}><Icon name="home" />Homepage</button>}
                  <button type="button" onClick={() => remove(p)} className={`${small} !border-red-200 !text-red-600 hover:!bg-red-50`}><Icon name="trash" />Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="mt-6 text-xs text-gray-600">Draft pages are saved but only published pages appear in public navigation and on the site.</p>
      </div>
    </DashboardShell>
  );
}