'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useDialog } from '@/components/Dialog';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.admin.users()
      .then((list) => setUsers(list.filter((u) => u.role !== 'admin')))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const dialog = useDialog();
  const remove = async (id) => {
    if (!(await dialog.confirm({ title: 'Delete user?', ok: 'Delete', danger: true }))) return;
    setError('');
    try {
      await api.admin.removeUser(id);
      setUsers((list) => list.filter((u) => u.id != id));
    } catch (e) {
      setError(e.message);
    }
  };

  const q = query.trim().toLowerCase();
  const visible = users.filter((u) => `${u.name} ${u.email} ${u.role}`.toLowerCase().includes(q));

  return (
    <div className="min-h-screen rounded-3xl bg-white p-4 sm:p-8">
      <div className="mx-auto max-w-6xl rounded-3xl border border-black bg-white p-5 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-black">Users</h1>
            <p className="mt-1 text-black">{loading ? <span className="inline-block h-4 w-20 animate-pulse rounded bg-gray-200" /> : `${users.length} total`}</p>
          </div>
          <input type="search" aria-label="Search users" placeholder="Search users..." value={query} onChange={(e) => setQuery(e.target.value)} className="w-full max-w-xs rounded-xl border border-black bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-black" />
        </div>

        {error && <div role="alert" className="mt-5 rounded-xl border border-black bg-white p-3 text-sm text-black">{error}</div>}

        <div className="mt-6 overflow-x-auto rounded-2xl border border-black bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="bg-white text-xs uppercase tracking-wide text-black">
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Websites</th>
                <th className="p-4">Subscribers</th>
                <th className="p-4">Joined</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((u) => (
                <tr key={u.id} className="border-t border-black hover:bg-gray-100">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black text-xs font-semibold uppercase text-white">{(u.name || u.email || '?').slice(0, 2)}</span>
                      <span className="font-medium text-black">{u.name}</span>
                    </div>
                  </td>
                  <td className="p-4 text-black">{u.email}</td>
                  <td className="p-4">{u.websites?.join(', ') || 'None'}</td>
                  <td className="p-4">{u.subscriberCount ?? 0}</td>
                  <td className="p-4">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'Unknown'}</td>
                  <td className="p-4 text-right">
                    <button type="button" onClick={() => remove(u.id)} className="rounded-lg border border-black px-3 py-1.5 text-xs font-medium text-black hover:bg-gray-100">Delete</button>
                  </td>
                </tr>
              ))}
              {!loading && visible.length === 0 && (
                <tr><td colSpan={6} className="p-8 text-center text-black">No users found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}