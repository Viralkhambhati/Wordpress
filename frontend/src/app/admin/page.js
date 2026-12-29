'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

const CARDS = [
  { label: 'Users', color: 'from-[#5048E5] to-[#8B5CF6]', icon: 'M16 20v-2a4 4 0 00-8 0v2M12 11a4 4 0 100-8 4 4 0 000 8z' },
  { label: 'Websites', color: 'from-[#0EA5E9] to-[#38BDF8]', icon: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18-3-3-3-15 0-18z' },
  { label: 'Pages', color: 'from-[#10B981] to-[#34D399]', icon: 'M6 3h8l4 4v14H6zM14 3v4h4' },
  { label: 'Media', color: 'from-[#EC4899] to-[#F472B6]', icon: 'M4 4h16v16H4zM4 17l5-5 4 4 3-3 4 4M15 8h.01' },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.admin.stats()
      .then(setStats)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen rounded-3xl bg-gradient-to-br from-[#C7D2FE] via-[#E9D5FF] to-[#BAE6FD] p-4 sm:p-8">
      <div className="mx-auto max-w-6xl rounded-3xl border border-white bg-white/60 p-5 shadow-2xl shadow-indigo-300/40 backdrop-blur sm:p-8">
        <h1 className="text-3xl font-semibold tracking-tight text-gray-950">Admin Dashboard</h1>
        <p className="mt-1 text-gray-600">Overview of your platform.</p>

        {error && <div role="alert" className="mt-5 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CARDS.map((c) => (
            <div key={c.label} className="rounded-2xl border border-indigo-100 bg-white p-5 shadow-lg shadow-indigo-200/40 transition hover:-translate-y-1 hover:shadow-xl motion-reduce:transform-none">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">{c.label}</p>
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-white ${c.color}`}>
                  <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d={c.icon} />
                  </svg>
                </span>
              </div>
              {loading ? (
                <div className="mt-4 h-10 w-16 animate-pulse rounded-lg bg-indigo-100" />
              ) : (
                <p className="mt-4 text-4xl font-bold text-gray-950">{error ? '—' : stats[c.label.toLowerCase()] ?? 0}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}