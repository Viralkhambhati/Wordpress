'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useDialog } from '@/components/Dialog';

const field = 'w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900';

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
      <div className="mx-auto max-w-5xl rounded-xl border border-black bg-white p-5 sm:p-8">
        <h1 className="text-3xl font-semibold tracking-tight text-gray-950">Services</h1>
        <p className="mt-1 text-gray-600">Add and manage the services you offer.</p>

        <form onSubmit={add} className="mt-6 grid gap-3 rounded-xl border border-black bg-white p-4 md:grid-cols-[1fr_1.5fr_0.7fr_auto]">
          <input aria-label="Name" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} className={field} required />
          <input aria-label="Description" placeholder="Description" value={desc} onChange={(e) => setDesc(e.target.value)} className={field} />
          <input aria-label="Price" placeholder="Price" value={price} onChange={(e) => setPrice(e.target.value)} className={field} />
          <button type="submit" disabled={saving} className="rounded-lg bg-black px-6 py-3 text-sm font-semibold text-white hover:bg-gray-700 disabled:opacity-60">
            {saving ? 'Adding...' : '＋ Add'}
          </button>
        </form>

        {error && <div role="alert" className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

        <div className="mt-6 space-y-3">
          {loading && <p className="text-sm text-gray-500">Loading...</p>}
          {!loading && !error && services.length === 0 && (
            <p className="rounded-xl border border-dashed border-black bg-white p-8 text-center text-sm text-gray-500">No services yet. Add your first one above.</p>
          )}
          {services.map((s) => (
            <div key={s.id} className="flex items-center justify-between gap-4 rounded-xl border border-black bg-white p-4">
              <div className="flex min-w-0 items-center gap-4">
                <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-lg text-black">✦</span>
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