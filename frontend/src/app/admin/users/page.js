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
    <div className="min-h-screen rounded-3xl bg-gradient-to-br from-[#C7D2FE] via-[#E9D5FF] to-[#BAE6FD] p-4 sm:p-8">
      <div className="mx-auto max-w-6xl rounded-3xl border border-white bg-white/60 p-5 shadow-2xl shadow-indigo-300/40 backdrop-blur sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-gray-950">Users</h1>
            <p className="mt-1 text-gray-600">{loading ? 'Loading...' : `${users.length} total`}</p>
          </div>
          <input type="search" aria-label="Search users" placeholder="Search users..." value={query} onChange={(e) => setQuery(e.target.value)} className="w-full max-w-xs rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#5048E5] focus:ring-4 focus:ring-indigo-100" />
        </div>

        {error && <div role="alert" className="mt-5 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

        <div className="mt-6 overflow-x-auto rounded-2xl border border-indigo-100 bg-white shadow-lg shadow-indigo-200/40">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="bg-indigo-50 text-xs uppercase tracking-wide text-indigo-900">
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((u) => (
                <tr key={u.id} className="border-t border-gray-100 hover:bg-indigo-50/40">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#5048E5] to-[#8B5CF6] text-xs font-semibold uppercase text-white">{(u.name || u.email || '?').slice(0, 2)}</span>
                      <span className="font-medium text-gray-900">{u.name}</span>
                    </div>
                  </td>
                  <td className="p-4 text-gray-600">{u.email}</td>
                  <td className="p-4 text-right">
                    <button type="button" onClick={() => remove(u.id)} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50">Delete</button>
                  </td>
                </tr>
              ))}
              {!loading && visible.length === 0 && (
                <tr><td colSpan={3} className="p-8 text-center text-gray-500">No users found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}