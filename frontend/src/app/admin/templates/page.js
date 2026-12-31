'use client';
import Skeleton from '@/components/Skeleton';
import { Plus } from 'lucide-react';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useDialog } from '@/components/Dialog';

const field = 'w-full rounded-xl border border-gray-200 bg-slate-50 px-4 py-3 text-sm text-gray-900 outline-none focus:border-[#5048E5] focus:bg-white focus:ring-4 focus:ring-indigo-100';

export default function AdminTemplates() {
  const [templates, setTemplates] = useState([]);
  const [name, setName] = useState('');
  const [cat, setCat] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.admin.templates()
      .then(setTemplates)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const add = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const t = await api.admin.createTemplate({ name, category: cat });
      setTemplates((list) => [...list, t]);
      setName('');
      setCat('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const dialog = useDialog();
  const remove = async (template) => {
    if (!(await dialog.confirm({ title: 'Confirm delete', message: `Delete "${template.name}"?`, ok: 'Delete', danger: true }))) return;
    setError('');
    try {
      await api.admin.removeTemplate(template.id);
      setTemplates((list) => list.filter((t) => t.id != template.id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen rounded-3xl bg-gradient-to-br from-[#C7D2FE] via-[#E9D5FF] to-[#BAE6FD] p-4 sm:p-8">
      <div className="mx-auto max-w-5xl rounded-3xl border border-white bg-white/60 p-5 shadow-2xl shadow-indigo-300/40 backdrop-blur sm:p-8">
        <h1 className="text-3xl font-semibold tracking-tight text-gray-950">Templates</h1>
        <p className="mt-1 text-gray-600">Add and manage website templates.</p>

        <form onSubmit={add} className="mt-6 grid gap-3 rounded-2xl border border-indigo-100 bg-white p-4 shadow-lg shadow-indigo-200/40 md:grid-cols-[1.5fr_1fr_auto]">
          <input aria-label="Template name" placeholder="Template name" value={name} onChange={(e) => setName(e.target.value)} className={field} required />
          <input aria-label="Category" placeholder="Category" value={cat} onChange={(e) => setCat(e.target.value)} className={field} />
          <button type="submit" disabled={saving} className="rounded-xl bg-[#5048E5] px-6 py-3 text-sm font-semibold text-white hover:bg-[#4038C9] disabled:opacity-60">
            {saving ? 'Adding...' : <><Plus size={14} className="inline" /> Add</>}
          </button>
        </form>

        {error && <div role="alert" className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {loading && <Skeleton />}
          {!loading && !error && templates.length === 0 && (
            <p className="col-span-full rounded-2xl border border-dashed border-indigo-200 bg-white p-8 text-center text-sm text-gray-500">No templates yet. Add your first one above.</p>
          )}
          {templates.map((t) => (
            <div key={t.id} className="overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-md shadow-indigo-200/30 transition hover:-translate-y-1 hover:shadow-xl motion-reduce:transform-none">
              <div aria-hidden="true" className="space-y-2 bg-gradient-to-br from-indigo-100 to-sky-100 p-5">
                <div className="h-3 w-1/2 rounded bg-[#5048E5]/70" />
                <div className="h-2 w-3/4 rounded bg-white" />
                <div className="h-14 rounded-lg bg-white/80" />
              </div>
              <div className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-gray-900">{t.name}</p>
                  <p className="truncate text-sm text-gray-500">{t.category}</p>
                </div>
                <button type="button" onClick={() => remove(t)} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}