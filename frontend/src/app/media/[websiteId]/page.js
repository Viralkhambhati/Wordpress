'use client';
import { Check } from 'lucide-react';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { useDialog } from '@/components/Dialog';
import DashboardShell from '@/components/DashboardShell';


const formatSize = (bytes) => {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB'];
  let i = 0;
  let n = bytes;
  while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
  return `${n.toFixed(1)} ${units[i]}`;
};

const card = 'rounded-xl border border-black bg-white shadow-lg p-5';
const primary = 'inline-flex cursor-pointer items-center gap-2 rounded-lg bg-black px-4 py-2 text-sm font-medium text-white shadow-md hover:bg-gray-700';
const small = 'inline-flex items-center gap-1.5 rounded-lg border border-black bg-white px-3 py-1.5 text-xs font-medium text-black hover:bg-gray-50';
const danger = `${small} !border-red-200 !text-red-600 hover:!bg-red-50`;

const ICONS = {
  upload: 'M12 16V4M7 9l5-5 5 5M4 20h16',
  search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4',
  image: 'M4 4h16v16H4zM4 17l5-5 4 4 3-3 4 4M15 8h.01',
  open: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14',
};

function Icon({ name, size = 15 }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      <path d={ICONS[name]} />
    </svg>
  );
}

export default function MediaLibraryPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-gray-500">Loading...</div>}>
      <MediaLibrary />
    </Suspense>
  );
}

function MediaLibrary() {
  const { user, loading } = useAuth();
  const params = useParams();
  const websiteId = params.websiteId;
  const [files, setFiles] = useState([]);
  const [pages, setPages] = useState([]);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    const [m, p] = await Promise.all([api.media.list(websiteId), api.pages.list(websiteId)]);
    setFiles(m);
    setPages(p);
  };

  useEffect(() => {
    if (!user) return;
    load().catch((e) => setError(e.message));
  }, [user, websiteId]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('image', file);
      fd.append('websiteId', websiteId);
      const created = await api.media.upload(fd);
      setFiles((prev) => [created, ...prev]);
      setSelectedId(created.id);
      setNotice(`Uploaded "${file.name}".`);
    } catch (e) { setError(e.message); } finally { setUploading(false); e.target.value = ''; }
  };

  const updateAlt = async (media, alt) => {
    try {
      const updated = await api.media.update(media.id, { alt });
      setFiles((prev) => prev.map((f) => (f.id === media.id ? updated : f)));
    } catch (e) { setError(e.message); }
  };

  const dialog = useDialog();
  const remove = async (media) => {
    if (!(await dialog.confirm({ title: 'Confirm delete', message: `Delete "${media.originalName}"? It will be blocked if it is still in use.`, ok: 'Delete', danger: true }))) return;
    setError('');
    try {
      await api.media.remove(media.id);
      setFiles((prev) => prev.filter((f) => f.id !== media.id));
      if (selectedId === media.id) setSelectedId(null);
      setNotice('Media deleted.');
    } catch (e) { setError(e.message); }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return files;
    return files.filter((f) => `${f.originalName} ${f.filename} ${f.alt || ''}`.toLowerCase().includes(q));
  }, [files, query]);

  const selected = files.find((f) => f.id === selectedId) || null;
  const insertTarget = pages[0] || null;

  return (
    <DashboardShell websiteId={websiteId}>
      <div className="rounded-xl border border-black p-3 sm:p-6">
        <div className={`${card} mb-6 flex flex-wrap items-center justify-between gap-3 p-5`}>
          <div>
            <h1 className="text-2xl font-bold text-black">Media Library</h1>
            <p className="text-sm text-gray-500">Upload images, edit alt text, select and reuse them across your site.</p>
          </div>
          <label className={primary}>
            <Icon name="upload" />{uploading ? 'Uploading...' : 'Upload image'}
            <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          </label>
        </div>

        {error && <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        {notice && <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</div>}

        <div className="mb-4 flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3 text-gray-600 focus-within:border-black focus-within:ring-2 focus-within:ring-black">
          <Icon name="search" size={18} />
          <input aria-label="Search media" placeholder="Search by filename or alt text..." value={query} onChange={(e) => setQuery(e.target.value)} className="w-full bg-transparent text-sm text-black outline-none" />
        </div>

        {selected && (
          <div className={`${card} mb-6 flex flex-wrap items-center gap-4 p-4`}>
            <img src={selected.url} alt={selected.alt || selected.originalName} className="h-24 w-24 rounded-lg border border-black object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-gray-900">{selected.originalName}</p>
              <p className="text-xs text-gray-500">{selected.mimeType} · {formatSize(selected.size)}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {insertTarget ? (
                <Link href={`/builder/${websiteId}?page=${insertTarget.id}&insertImage=${encodeURIComponent(selected.url)}`} className={primary}>
                  <Icon name="image" />Use in builder
                </Link>
              ) : (
                <span className="text-sm text-gray-500">Create a page first to insert images.</span>
              )}
              <button type="button" onClick={() => setSelectedId(null)} className={small}>Clear selection</button>
            </div>
          </div>
        )}

        {filtered.length === 0 ? (
          <div className={`${card} flex flex-col items-center gap-3 p-10 text-center`}>
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-black"><Icon name="image" size={20} /></span>
            <p className="text-gray-600">{query ? 'No media matches your search.' : 'No media yet. Upload your first image.'}</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((f) => (
              <div key={f.id} className={`${card} p-4 ${selectedId === f.id ? 'ring-2 ring-black' : ''}`}>
                <div className="relative">
                  <img src={f.url} alt={f.alt || f.originalName} className="h-40 w-full rounded-lg object-cover" />
                  <button type="button" onClick={() => setSelectedId(f.id)} className={`absolute right-2 top-2 rounded px-3 py-1 text-xs font-medium shadow ${selectedId === f.id ? 'bg-black text-white' : 'bg-white/90 text-black'}`}>
                    {selectedId === f.id ? <><Check size={14} className="inline" /> Selected</> : 'Select'}
                  </button>
                </div>
                <div className="mt-3 space-y-1">
                  <p className="truncate text-sm font-medium text-black">{f.originalName}</p>
                  <p className="text-xs text-gray-500">{f.mimeType} · {formatSize(f.size)}</p>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <button type="button" onClick={() => remove(f)} className={danger}><Icon name="trash" />Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}