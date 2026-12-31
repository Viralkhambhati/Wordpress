'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import DashboardShell from '@/components/DashboardShell';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { EMPTY, TYPES, SiteHeader, SiteFooter } from '@/components/Chrome';

const input = 'w-full rounded-lg border border-gray-200 px-3 py-2 text-sm';
const LIMITS = { heading: 80, text: 200, placeholder: 60 };
const LABELS = { alt: 'Logo alt text', newTab: 'Open in new tab', show: 'Show newsletter', company: 'Company number', country: 'Registration country', year: 'Copyright year', copyright: 'Copyright text', legal: 'Legal information' };

export default function HeaderFooterPage() {
  return <Suspense fallback={<p className="p-8">Loading...</p>}><Editor /></Suspense>;
}

function Editor() {
  const { websiteId } = useParams();
  const router = useRouter();
  const { user, loading } = useAuth();
  const [site, setSite] = useState(null);
  const [c, setC] = useState(EMPTY);
  const [tab, setTab] = useState('header');
  const [status, setStatus] = useState('');

  useEffect(() => { if (!loading && !user) router.replace('/login'); }, [loading, user, router]);
  useEffect(() => {
    if (!user) return;
    api.websites.get(websiteId).then((w) => { setSite(w); setC({ ...EMPTY, ...w.globalStyles?.chrome }); }).catch((e) => setStatus(e.message));
  }, [user, websiteId]);

  const set = (key, value) => { setC((old) => ({ ...old, [key]: value })); setStatus('Unsaved changes'); };

  async function upload(file, done) {
    if (!file) return;
    const form = new FormData();
    form.append('websiteId', websiteId);
    form.append('image', file);
    try { done((await api.media.upload(form)).url); } catch (e) { setStatus(e.message); }
  }

  async function save() {
    setStatus('Saving...');
    try {
      await api.websites.updateGlobalStyles(websiteId, { chrome: c });
      setStatus('Saved. Live on all pages.');
    } catch (e) { setStatus(e.message); }
  }

  function field(k, v, change) {
    const label = LABELS[k] || k[0].toUpperCase() + k.slice(1);
    if (typeof v === 'boolean') return <label key={k} className="flex gap-2 text-sm"><input type="checkbox" checked={v} onChange={(e) => change(e.target.checked)} />{label}</label>;
    const max = tab === 'newsletter' ? LIMITS[k] : undefined;
    const props = { className: input, value: v, maxLength: max, onChange: (e) => change(e.target.value) };
    return (
      <label key={k} className="block space-y-1 text-sm">
        <span className="flex justify-between">{label}{max && <span className="text-gray-400">{v.length}/{max}</span>}</span>
        {k === 'type' ? <select {...props}>{Object.keys(TYPES).map((t) => <option key={t}>{t}</option>)}</select>
          : ['address', 'legal', 'text'].includes(k) && tab !== 'header' ? <textarea {...props} rows={3} /> : k === 'logo' ? (
          <div className="flex items-center gap-2">
            <input type="text" readOnly className={input} value={(String(v).split('/').pop() || 'No file selected')} placeholder="No file selected" />
            <input type="file" accept="image/*" className="text-xs" onChange={(e) => upload(e.target.files[0], change)} />
          </div>
        ) : <input {...props} />}
      </label>
    );
  }
  const group = (key) => Object.entries(c[key]).map(([k, v]) => field(k, v, (next) => set(key, { ...c[key], [k]: next })));
  const card = (title, body) => <div className="space-y-3 rounded-xl border border-black bg-white p-4"><h3 className="font-semibold text-black">{title}</h3>{body}</div>;

  return (
    <DashboardShell websiteId={websiteId}>
      <div className="space-y-4 text-gray-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold">Header &amp; Footer</h1>
          <div className="flex items-center gap-3 text-sm"><span>{status}</span><button type="button" onClick={save} disabled={!site} className="rounded-lg bg-black px-4 py-2 text-white">Save</button></div>
        </div>
        <div className="overflow-hidden rounded-xl border" onClickCapture={(e) => e.preventDefault()}>
          {tab === 'header' ? <SiteHeader chrome={c} name={site?.name} websiteId={websiteId} /> : <SiteFooter chrome={c} name={site?.name} websiteId={websiteId} />}
        </div>
        <div className="flex gap-2">
          {['header', 'newsletter', 'footer'].map((t) => <button key={t} type="button" onClick={() => setTab(t)} className={`rounded-lg px-4 py-2 text-sm capitalize border border-black ${tab === t ? 'bg-black text-white' : 'text-black hover:bg-gray-100'}`}>{t}</button>)}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {tab === 'header' && <>
            {card('Logo', ['logo', 'alt'].map((k) => field(k, c[k], (v) => set(k, v))))}
            {card('Navigation links', <a className="text-sm text-black" href={`/navigation/${websiteId}`}>Manage menus on the Navigation page →</a>)}
            {card('Primary button', group('primary'))}
            {card('Secondary button', group('secondary'))}
          </>}
          {tab === 'newsletter' && card('Newsletter', group('news'))}
          {tab === 'footer' && card('Footer', group('footer'))}
        </div>
      </div>
    </DashboardShell>
  );
}
