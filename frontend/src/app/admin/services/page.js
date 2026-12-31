'use client';
import Skeleton from '@/components/Skeleton';
import { Sparkles } from 'lucide-react';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useDialog } from '@/components/Dialog';
import { useToast } from '@/components/Toast';

const field = 'w-full rounded-lg border border-black bg-white px-3 py-2 text-sm text-black';

export default function AdminServices() {
  const [services, setServices] = useState([]);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [price, setPrice] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const toast = useToast();
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    api.admin.services()
      .then(setServices)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const reset = () => { setEditing(null); setName(''); setDesc(''); setPrice(''); };
  const edit = (s) => { setEditing(s.id); setName(s.name || ''); setDesc(s.description || ''); setPrice(s.price || ''); };

  const add = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const body = { name, description: desc, price };
      const saved = editing ? await api.admin.updateService(editing, body) : await api.admin.createService(body);
      setServices((list) => (editing ? list.map((x) => (x.id === editing ? saved : x)) : [...list, saved]));
      reset();
      toast('Service saved.', 'success');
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
      if (editing === service.id) reset();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen rounded-3xl bg-white p-4 sm:p-8">
      <div className="mx-auto max-w-5xl rounded-xl border border-black bg-white p-5 sm:p-8">
        <h1 className="text-3xl font-semibold tracking-tight text-black">Services</h1>
        <p className="mt-1 text-black">Add and manage the services you offer.</p>

        <form onSubmit={add} className="mt-6 grid gap-3 rounded-xl border border-black bg-white p-4 md:grid-cols-[1fr_1.5fr_0.7fr_auto]">
          <input aria-label="Name" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} className={field} required />
          <input aria-label="Description" placeholder="Description" value={desc} onChange={(e) => setDesc(e.target.value)} className={field} />
          <input aria-label="Price" placeholder="Price" value={price} onChange={(e) => setPrice(e.target.value)} className={field} />
          <button type="submit" disabled={saving} className="rounded-lg bg-black px-6 py-3 text-sm font-semibold text-white hover:bg-gray-100 disabled:opacity-60">
            {saving ? 'Saving...' : editing ? 'Update' : 'Add'}
          </button>
          {editing && <button type="button" onClick={reset} className="justify-self-start text-sm underline">Cancel editing</button>}
        </form>

        {error && <div role="alert" className="mt-4 rounded-xl border border-black bg-white p-3 text-sm text-black">{error}</div>}

        <div className="mt-6 space-y-3">
          {loading && <Skeleton />}
          {!loading && !error && services.length === 0 && (
            <p className="rounded-xl border border-dashed border-black bg-white p-8 text-center text-sm text-black">No services yet. Add your first one above.</p>
          )}
          {services.map((s) => (
            <div key={s.id} className="flex items-center justify-between gap-4 rounded-xl border border-black bg-white p-4">
              <div className="flex min-w-0 items-center gap-4">
                <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-lg text-black"><Sparkles size={18} aria-hidden="true" /></span>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-black">{s.name}</p>
                  <p className="text-sm text-black">{s.description}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-4">
                <p className="font-bold text-black">{s.price}</p>
                <button type="button" onClick={() => edit(s)} className="rounded-lg border border-black px-3 py-1.5 text-xs font-medium">Edit</button>
                <button type="button" onClick={() => remove(s)} className="rounded-lg border border-black px-3 py-1.5 text-xs font-medium text-black hover:bg-gray-100">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}