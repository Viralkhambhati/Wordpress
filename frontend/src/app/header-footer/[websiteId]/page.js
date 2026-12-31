'use client';
import Skeleton from '@/components/Skeleton';
import { ArrowRight } from 'lucide-react';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import DashboardShell from '@/components/DashboardShell';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { useDialog } from '@/components/Dialog';
import { pageOf, toPage } from '@/lib/links';
import { themeCss } from '@/components/theme';
import { EMPTY, TYPES, SiteHeader, SiteFooter } from '@/components/Chrome';
import { MediaPicker } from '@/components/MediaPicker';
import { useToast } from '@/components/Toast';

const input = 'w-full rounded-lg border border-gray-200 px-3 py-2 text-sm';
const LIMITS = { heading: 80, text: 200, placeholder: 60 };
const LABELS = { alt: 'Logo alt text', newTab: 'Open in new tab', show: 'Show newsletter', company: 'Company number', country: 'Registration country', year: 'Copyright year', copyright: 'Copyright text', legal: 'Legal information' };

export default function HeaderFooterPage() {
  return <Suspense fallback={<Skeleton />}><Editor /></Suspense>;
}

function Editor() {
  const { websiteId } = useParams();
  const router = useRouter();
  const dialog = useDialog();
  const toast = useToast();
  const [pages, setPages] = useState([]);
  const { user, loading } = useAuth();
  const [site, setSite] = useState(null);
  const [c, setC] = useState(EMPTY);
  const [tab, setTab] = useState('header');
  const [status, setStatus] = useState('');
  const [mediaOpen, setMediaOpen] = useState(false);
  const mediaTarget = useRef(null);

  useEffect(() => { if (!loading && !user) router.replace('/login'); }, [loading, user, router]);
  useEffect(() => {
    if (!user) return;
    Promise.all([api.websites.get(websiteId), api.pages.list(websiteId)]).then(([w, list]) => {
      const chrome = { ...EMPTY, ...w.globalStyles?.chrome };
      for (const k of ['primary', 'secondary']) chrome[k] = { ...chrome[k], ...toPage(pageOf(list, chrome[k])) };
      setSite(w);
      setPages(list);
      setC(chrome);
    }).catch((e) => setStatus(e.message));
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
    if (['primary', 'secondary'].some((k) => c[k].text && !c[k].pageId)) {
      setTab('header');
      return dialog.alert('Select a page for each button, or clear its text to hide the button.', 'Page not selected');
    }
    setStatus('Saving...');
    try {
      await api.websites.updateGlobalStyles(websiteId, { chrome: c });
      setStatus('Saved. Live on all pages.');
      toast('Header & Footer saved.', 'success');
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
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex-1 min-w-0"><input type="text" readOnly className={input} value={(String(v).split('/').pop() || 'No file selected')} placeholder="No file selected" /></div>
              <input type="file" accept="image/*" className="text-xs" onChange={(e) => upload(e.target.files[0], change)} />
              <button type="button" className="rounded-lg bg-black px-3 py-1.5 text-xs font-medium text-white hover:bg-gray-700" onClick={() => { mediaTarget.current = change; setMediaOpen(true); }}>Select from library</button>
            </div>
            {v && <img src={v} alt={c.alt || 'Logo'} className="h-12 w-auto rounded-lg border border-gray-200 object-contain bg-white" />}
          </div>
        ) : <input {...props} />}
      </label>
    );
  }
  const pageSelect = (key) => (
    <label key="url" className="block space-y-1 text-sm">
      <span>Page</span>
      <select className={input} value={c[key].pageId || ''} onChange={(e) => set(key, { ...c[key], ...toPage(pages.find((p) => p.id === e.target.value)) })}>
        <option value="">Select a page</option>
        {pages.map((p) => <option key={p.id} value={p.id}>{p.title} (/{p.slug}){p.status === 'published' ? '' : ' - draft'}</option>)}
      </select>
    </label>
  );
  const group = (key) => Object.entries(c[key]).filter(([k]) => k !== 'pageId' && k !== 'links').map(([k, v]) => (k === 'url' ? pageSelect(key) : field(k, v, (next) => set(key, { ...c[key], [k]: next }))));
  const card = (title, body) => <div className="space-y-3 rounded-xl border border-black bg-white p-4"><h3 className="font-semibold text-black">{title}</h3>{body}</div>;

  const colors = { ...EMPTY.colors, ...c.colors };
  const links = c.footer.links || [];
  const setLinks = (next) => set('footer', { ...c.footer, links: next });
  const editLink = (i, patch) => setLinks(links.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  return (
    <DashboardShell websiteId={websiteId}>
      <div className="space-y-4 text-gray-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold">Header &amp; Footer</h1>
          <div className="flex items-center gap-3 text-sm"><span>{status}</span><button type="button" onClick={save} disabled={!site} className="rounded-lg bg-black px-4 py-2 text-white">Save</button></div>
        </div>
        <style>{themeCss(site?.globalStyles)}</style>
        <div className="site overflow-hidden rounded-xl border" onClickCapture={(e) => e.preventDefault()}>
          {tab === 'header' ? <SiteHeader chrome={{ ...c, menus: site?.globalStyles?.menus }} name={site?.name} websiteId={websiteId} /> : <SiteFooter chrome={{ ...c, menus: site?.globalStyles?.menus }} name={site?.name} websiteId={websiteId} />}
        </div>
        <div className="flex gap-2">
          {['header', 'newsletter', 'footer'].map((t) => <button key={t} type="button" onClick={() => setTab(t)} className={`rounded-lg px-4 py-2 text-sm capitalize border border-black ${tab === t ? 'bg-black text-white' : 'text-black hover:bg-gray-100'}`}>{t}</button>)}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {tab === 'header' && <>
            {card('Header colours', [['bg', 'Background'], ['text', 'Navigation text']].map(([k, label]) => (
              <label key={k} className="flex items-center justify-between text-sm">{label}<input type="color" value={colors[k]} onChange={(e) => set('colors', { ...colors, [k]: e.target.value })} /></label>
            )))}
            {card('Logo', ['logo', 'alt'].map((k) => field(k, c[k], (v) => set(k, v))))}
            {card('Navigation links', <a className="text-sm text-black" href={`/navigation/${websiteId}`}>Manage menus on the Navigation page <ArrowRight size={14} className="inline align-[-2px]" aria-hidden="true" /></a>)}
            {card('Primary button', group('primary'))}
            {card('Secondary button', group('secondary'))}
          </>}
          {tab === 'newsletter' && card('Newsletter', group('news'))}
          {tab === 'footer' && card('Footer', group('footer'))}
          {tab === 'footer' && card('Footer links', <>
            <datalist id="page-urls">{pages.map((p) => <option key={p.id} value={`/${p.slug}`}>{p.title}</option>)}</datalist>
            {links.map((l, i) => (
              <div key={i} className="space-y-2 rounded-lg border p-2">
                <input className={input} placeholder="Label" value={l.label} onChange={(e) => editLink(i, { label: e.target.value })} />
                <input className={input} list="page-urls" placeholder="/page or https://..." value={l.url} onChange={(e) => editLink(i, { url: e.target.value })} />
                <div className="flex justify-between text-sm">
                  <label className="flex gap-2"><input type="checkbox" checked={!!l.newTab} onChange={(e) => editLink(i, { newTab: e.target.checked })} />Open in new tab</label>
                  <button type="button" className="text-red-600" onClick={() => setLinks(links.filter((_, j) => j !== i))}>Remove</button>
                </div>
              </div>
            ))}
            <button type="button" className="rounded-lg border border-black px-3 py-1.5 text-sm" onClick={() => setLinks([...links, { label: '', url: '' }])}>+ Add link</button>
          </>)}
        </div>
        <MediaPicker open={mediaOpen} onClose={() => setMediaOpen(false)} onPick={(url) => mediaTarget.current?.(url)} websiteId={websiteId} />
      </div>
    </DashboardShell>
  );
}
