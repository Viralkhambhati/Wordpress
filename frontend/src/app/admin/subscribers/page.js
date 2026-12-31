'use client';

import { SkeletonList } from '@/components/Skeleton';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

const date = (v) => new Date(v).toLocaleString();
const TABS = {
  subscribers: { label: 'Subscribers', load: () => api.admin.subscribers(), cols: [['Email', (r) => r.email], ['Website', (r) => r.website], ['Owner', (r) => [r.owner, r.ownerEmail].filter(Boolean).join(', ')], ['Subscribed', (r) => date(r.createdAt)]] },
  messages: { label: 'Contact messages', load: () => api.admin.messages(), cols: [['Name', (r) => r.name], ['Email', (r) => r.email], ['Service', (r) => r.service || 'General'], ['Message', (r) => r.message], ['Received', (r) => date(r.createdAt)]] },
};

export default function AdminSubscribers() {
  const [tab, setTab] = useState('subscribers');
  const [data, setData] = useState({});
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([TABS.subscribers.load(), TABS.messages.load()])
      .then(([subscribers, messages]) => setData({ subscribers, messages }))
      .catch((e) => setError(e.message));
  }, []);

  const { cols } = TABS[tab];
  const q = query.trim().toLowerCase();
  const rows = (data[tab] || []).filter((r) => cols.some(([, get]) => String(get(r)).toLowerCase().includes(q)));

  return (
    <div className="mx-auto max-w-6xl rounded-xl border border-black bg-white p-5 text-black sm:p-8">
      <h1 className="text-3xl font-semibold tracking-tight">Subscribers and messages</h1>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {Object.entries(TABS).map(([k, t]) => <button key={k} type="button" onClick={() => setTab(k)} className={`rounded-lg border border-black px-4 py-2 text-sm ${tab === k ? 'bg-black text-white' : 'bg-white'}`}>{t.label} ({data[k]?.length ?? 0})</button>)}
        </div>
        <input type="search" aria-label="Search" placeholder="Search..." value={query} onChange={(e) => setQuery(e.target.value)} className="w-full max-w-xs rounded-lg border border-black px-3 py-2 text-sm" />
      </div>
      {error && <p role="alert" className="mt-4 border-l-4 border-black pl-4 text-sm">{error}</p>}
      <div className="mt-5 overflow-x-auto rounded-xl border border-black">
        <table className="w-full text-left text-sm">
          <thead className="bg-black text-white"><tr>{cols.map(([h]) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((r) => <tr key={r.id} className="border-t border-black align-top">{cols.map(([h, get]) => <td key={h} className="whitespace-pre-wrap break-words p-3">{get(r)}</td>)}</tr>)}
            {!rows.length && <tr><td colSpan={cols.length} className="p-8 text-center">{!error && !data[tab] ? <SkeletonList /> : 'Nothing here yet.'}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
