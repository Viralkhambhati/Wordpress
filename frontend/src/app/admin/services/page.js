'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useDialog } from '@/components/Dialog';

const field = 'w-full rounded-xl border border-gray-200 bg-slate-50 px-4 py-3 text-sm text-gray-900 outline-none focus:border-[#5048E5] focus:bg-white focus:ring-4 focus:ring-indigo-100';

export default function AdminServices() {
  const [services, setServices] = useState([]);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [price, setPrice] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.admin.services()
      .then(setServices)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const add = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const s = await api.admin.createService({ name, description: desc, price });
      setServices((list) => [...list, s]);
      setName('');
      setDesc('');
      setPrice('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const dialog = useDialog();
  const remove = async (service) => {
    if (!(await dialog.confirm({ title: 'Confirm delete', message: `Delete "${service.name}"?`, ok: 'Delete', danger: true }))) return;
    setError('');
    try {
      await api.admin.removeService(service.id);
      setServices((list) => list.filter((s) => s.id != service.id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen rounded-3xl bg-gradient-to-br from-[#C7D2FE] via-[#E9D5FF] to-[#BAE6FD] p-4 sm:p-8">
      <div className="mx-auto max-w-5xl rounded-3xl border border-white bg-white/60 p-5 shadow-2xl shadow-indigo-300/40 backdrop-blur sm:p-8">
        <h1 className="text-3xl font-semibold tracking-tight text-gray-950">Services</h1>
        <p className="mt-1 text-gray-600">Add and manage the services you offer.</p>

        <form onSubmit={add} className="mt-6 grid gap-3 rounded-2xl border border-indigo-100 bg-white p-4 shadow-lg shadow-indigo-200/40 md:grid-cols-[1fr_1.5fr_0.7fr_auto]">
          <input aria-label="Name" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} className={field} required />
          <input aria-label="Description" placeholder="Description" value={desc} onChange={(e) => setDesc(e.target.value)} className={field} />
          <input aria-label="Price" placeholder="Price" value={price} onChange={(e) => setPrice(e.target.value)} className={field} />
          <button type="submit" disabled={saving} className="rounded-xl bg-[#5048E5] px-6 py-3 text-sm font-semibold text-white hover:bg-[#4038C9] disabled:opacity-60">
            {saving ? 'Adding...' : '＋ Add'}
          </button>
        </form>

        {error && <div role="alert" className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

        <div className="mt-6 space-y-3">
          {loading && <p className="text-sm text-gray-500">Loading...</p>}
          {!loading && !error && services.length === 0 && (
            <p className="rounded-2xl border border-dashed border-indigo-200 bg-white p-8 text-center text-sm text-gray-500">No services yet. Add your first one above.</p>
          )}
          {services.map((s) => (
            <div key={s.id} className="flex items-center justify-between gap-4 rounded-2xl border border-indigo-100 bg-white p-4 shadow-md shadow-indigo-200/30">
              <div className="flex min-w-0 items-center gap-4">
                <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-lg text-[#5048E5]">✦</span>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-gray-900">{s.name}</p>
                  <p className="text-sm text-gray-500">{s.description}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-4">
                <p className="font-bold text-gray-950">{s.price}</p>
                <button type="button" onClick={() => remove(s)} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}