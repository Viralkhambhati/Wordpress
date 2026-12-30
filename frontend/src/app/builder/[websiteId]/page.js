'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import PublishSite from '@/components/PublishSite';
import { themeCss } from '@/components/theme';
import { EMPTY, SiteHeader, SiteFooter } from '@/components/Chrome';
import Section, { KINDS, SIZES, createSection } from '@/components/Sections';

const input = 'w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900';
const btn = 'rounded-lg border border-gray-200 px-3 py-1.5 text-sm hover:bg-gray-50 disabled:opacity-40';
const WIDTHS = { desktop: 1100, tablet: 768, mobile: 390 };
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

function Tabs({ items, value, onChange }) {
  return (
    <div className="flex gap-1 rounded-xl bg-gray-100 p-1">
      {items.map((t) => <button key={t} type="button" onClick={() => onChange(t)} className={`flex-1 rounded-lg px-3 py-1.5 text-sm capitalize ${value === t ? 'bg-white font-medium shadow-sm' : 'text-gray-500'}`}>{t}</button>)}
    </div>
  );
}

function Field({ label, value, onChange, type = 'text', options, max }) {
  if (type === 'checkbox') return <label className="flex gap-2 text-sm capitalize"><input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />{label}</label>;
  const props = { value: value ?? '', onChange: (e) => onChange(e.target.value), className: input, maxLength: max };
  return (
    <label className="block space-y-1 text-sm capitalize">
      <span className="flex justify-between">{label}{max && <span className="text-gray-400">{String(value ?? '').length}/{max}</span>}</span>
      {options ? <select {...props}>{options.map((o) => <option key={o}>{o}</option>)}</select>
        : type === 'textarea' ? <textarea {...props} rows={4} /> : <input {...props} type={type} />}
    </label>
  );
}

export default function BuilderPage() {
  return <Suspense fallback={<p className="p-8">Loading...</p>}><Builder /></Suspense>;
}

function Builder() {
  const { websiteId } = useParams();
  const router = useRouter();
  const { user, loading } = useAuth();
  const [page, setPage] = useState(null);
  const [hist, setHist] = useState({ list: [{ sections: [], meta: {} }], i: 0 });
  const [saved, setSaved] = useState(null);
  const [selected, setSelected] = useState(null);
  const [left, setLeft] = useState('add');
  const [right, setRight] = useState('page');
  const [sTab, setSTab] = useState('content');
  const [pTab, setPTab] = useState('general');
  const [view, setView] = useState('website');
  const [device, setDevice] = useState('desktop');
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [site, setSite] = useState(null);
  const [media, setMedia] = useState([]);
  const [mediaOpen, setMediaOpen] = useState(false);
  const mediaTarget = useRef(null);

  useEffect(() => { if (!loading && !user) router.replace('/login'); }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    const qs = new URLSearchParams(window.location.search);
    api.websites.get(websiteId).then(setSite).catch(() => {});
    api.pages.list(websiteId).then(async (pages) => {
      const p = pages.find((x) => x.id === qs.get('page')) || pages.find((x) => x.isHomepage) || pages[0]
        || await api.pages.create({ websiteId, title: 'Home' });
    const sections = [...(p.layout?.elements || [])];
    const image = qs.get('insertImage');
    if (image) { const s = createSection('imageText'); s.content.image = image; sections.push(s); }
    const first = { sections, meta: { title: p.title, slug: p.slug, seoTitle: p.seoTitle || '', seoDescription: p.seoDescription || '', canonical: p.globalStyles?.canonical || '', noindex: !!p.globalStyles?.noindex } };
    setPage(p);
    setHist({ list: [first], i: 0 });
    setSaved(image ? null : first);
    api.media.list(websiteId).then(setMedia).catch(() => {});
    }).catch((e) => window.alert(e.message));
  }, [user, websiteId]);

  const doc = hist.list[hist.i];
  const { sections, meta } = doc;
  const dirty = saved !== doc;
  const current = sections.find((s) => s.id === selected);

  const commit = (patch) => setHist((h) => ({ list: [...h.list.slice(0, h.i + 1), { ...h.list[h.i], ...patch }], i: h.i + 1 }));
  const setSections = (next) => commit({ sections: next });
  const setMeta = (k) => (v) => commit({ meta: { ...meta, [k]: v } });
  const update = (id, patch) => setSections(sections.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const group = (name, k) => (v) => update(current.id, { [name]: { ...current[name], [k]: v } });
  const select = (id) => { setSelected(id); setRight('section'); };
  const move = (from, to) => {
    if (from < 0 || to < 0 || to >= sections.length) return;
    const next = [...sections];
    next.splice(to, 0, ...next.splice(from, 1));
    setSections(next);
  };
  const add = (kind) => { const s = createSection(kind); setSections([...sections, s]); select(s.id); };
  const duplicate = (s) => {
    const copy = { ...structuredClone(s), id: crypto.randomUUID() };
    setSections(sections.flatMap((x) => (x.id === s.id ? [x, copy] : [x])));
  };

  async function save(status = page.status) {
    setBusy(true);
    try {
      const { canonical, noindex, ...fields } = meta;
      const p = await api.pages.update(page.id, { ...fields, status, layout: { elements: sections }, globalStyles: { ...page.globalStyles, canonical, noindex } });
      setPage(p);
      setSaved(doc);
    } catch (e) { window.alert(e.message); }
    setBusy(false);
  }

  async function upload(file, done) {
    if (!file) return;
    const form = new FormData();
    form.append('websiteId', websiteId);
    form.append('image', file);
    try { done((await api.media.upload(form)).url); } catch (e) { window.alert(e.message); }
  }

  if (!user || !page) return <p className="p-8">Loading...</p>;

  const chrome = { ...EMPTY, ...site?.globalStyles?.chrome, menus: site?.globalStyles?.menus };
  const framed = site?.globalStyles?.chrome || site?.globalStyles?.menus;
  const frame = { onClickCapture: (e) => { e.preventDefault(); e.stopPropagation(); router.push(`/header-footer/${websiteId}`); }, title: 'Click to edit header and footer' };
  const actions = (s, i) => (
    <span className="flex gap-1 text-gray-700">
      {[['↑', 'Move up', () => move(i, i - 1)], ['↓', 'Move down', () => move(i, i + 1)], ['⧉', 'Duplicate', () => duplicate(s)], [s.hidden ? '🙈' : '👁', 'Show or hide', () => update(s.id, { hidden: !s.hidden })], ['🗑', 'Delete', () => window.confirm('Delete section?') && setSections(sections.filter((x) => x.id !== s.id))]].map(([icon, title, run]) => (
        <button key={title} type="button" title={title} onClick={(e) => { e.stopPropagation(); run(); }} className="rounded bg-white px-1.5 shadow-sm">{icon}</button>
      ))}
    </span>
  );
  const drag = (i) => ({
    draggable: true,
    onDragStart: (e) => e.dataTransfer.setData('text/plain', i),
    onDragOver: (e) => e.preventDefault(),
    onDrop: (e) => { e.preventDefault(); const from = e.dataTransfer.getData('text/plain'); if (from !== '') move(Number(from), i); },
  });
  const imageField = (label, value, set) => (
    <div className="space-y-2">
      <div className="block space-y-1 text-sm capitalize">
        <span className="flex justify-between">{label}</span>
        <input
          readOnly
          className={input}
          value={value ? value.split('/').pop() : ''}
          title={value}
        />
      </div>
      <div className="flex gap-2">
        <input type="file" accept="image/*,video/mp4" className="w-full text-xs" onChange={(e) => upload(e.target.files[0], set)} />
        <button type="button" onClick={() => { mediaTarget.current = set; setMediaOpen(true); }} className={btn}>Select from library</button>
      </div>
      {value && (
        <div className="flex items-center gap-2 mt-1">
          <img src={value} alt="" className="max-h-24 max-w-32 rounded-lg object-cover" />
          <span className="text-xs text-gray-500 truncate max-w-xs" title={value}>{value.split('/').pop()}</span>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex h-screen flex-col bg-white text-gray-900">
      <header className="flex items-center justify-between gap-3 border-b px-5 py-3">
        <div className="flex items-center gap-5">
          <Link href={`/pages/${websiteId}`} onClick={(e) => { if (dirty && !window.confirm('Leave without saving?')) e.preventDefault(); }}>← Pages</Link>
          <div>
            <p className="font-semibold">{meta.title} <span className={`ml-2 rounded-full border px-2 text-xs ${page.status === 'published' ? 'border-green-200 bg-green-50 text-green-700' : 'text-gray-500'}`}>{page.status}</span></p>
            <p className="text-sm text-gray-500">/{meta.slug}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* <PublishSite websiteId={websiteId} /> */}
          <Tabs items={Object.keys(WIDTHS)} value={device} onChange={setDevice} />
          <button type="button" className={btn} disabled={!hist.i} onClick={() => setHist((h) => ({ ...h, i: h.i - 1 }))}>↶</button>
          <button type="button" className={btn} disabled={hist.i === hist.list.length - 1} onClick={() => setHist((h) => ({ ...h, i: h.i + 1 }))}>↷</button>
          <a className={btn} href={`/preview/${websiteId}/${page.slug}`} target="_blank" rel="noreferrer" title="Shows the last saved version">Preview</a>
          <button type="button" className={btn} disabled={busy || !dirty} onClick={() => save()}>{busy ? 'Saving...' : 'Save'}</button>
          <button type="button" className={page.status === 'published' ? 'rounded-lg bg-red-600 px-4 py-1.5 text-sm text-white hover:bg-red-700' : 'rounded-lg bg-indigo-600 px-4 py-1.5 text-sm text-white hover:bg-indigo-700'} disabled={busy} onClick={() => save(page.status === 'published' ? 'draft' : 'published')}>{page.status === 'published' ? 'Unpublish' : 'Publish'}</button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="w-80 shrink-0 space-y-3 overflow-y-auto border-r p-4">
          <Tabs items={['add', 'layers']} value={left} onChange={setLeft} />
          {left === 'add' ? <>
            <input className={input} placeholder="Search sections..." value={query} onChange={(e) => setQuery(e.target.value)} />
            {Object.entries(KINDS).filter(([, k]) => k.label.toLowerCase().includes(query.toLowerCase())).map(([key, k]) => (
              <button key={key} type="button" onClick={() => add(key)} className="block w-full rounded-xl border p-4 text-left hover:border-violet-400">
                <b className="font-medium">{k.label}</b><span className="block text-sm text-gray-500">{k.hint}</span>
              </button>
            ))}
          </> : sections.map((s, i) => (
            <div key={s.id} {...drag(i)} onClick={() => select(s.id)} className={`flex cursor-grab items-center justify-between rounded-lg border p-2 text-sm ${selected === s.id ? 'border-violet-500 bg-violet-50' : ''}`}>
              <span>⋮⋮ {KINDS[s.kind]?.label || s.type}</span>{actions(s, i)}
            </div>
          ))}
        </aside>

        <main className="min-w-0 flex-1 overflow-auto bg-gray-50 p-4">
          <div className="mx-auto mb-4 w-56"><Tabs items={['website', 'structure']} value={view} onChange={setView} /></div>
          <style>{themeCss(site?.globalStyles)}</style>
          <div className="site mx-auto min-h-[500px] border" style={{ maxWidth: WIDTHS[device] }}>
            {framed && <div {...frame} onClickCapture={(e) => { if (!dirty || window.confirm('Leave without saving?')) frame.onClickCapture(e); else e.preventDefault(); }}><SiteHeader chrome={chrome} name={site.name} websiteId={websiteId} /></div>}
            {!sections.length && <p className="p-10 text-center text-gray-400">Add a section from the left panel</p>}
            {sections.map((s, i) => (
              <div key={s.id} {...drag(i)} onClickCapture={(e) => { if (e.target.closest('a')) e.preventDefault(); }} onClick={() => select(s.id)} className={`relative ${selected === s.id ? 'outline outline-2 outline-violet-500' : ''}`}>
                {selected === s.id && <div className="absolute right-2 top-2 z-10">{actions(s, i)}</div>}
                {view === 'website' && s.type === 'section' && !s.hidden && !s.adv.hide[device]
                  ? <Section section={s} device={device} websiteId={websiteId} />
                  : <div className="m-2 rounded-lg border border-dashed p-6 text-sm text-gray-500">{KINDS[s.kind]?.label || `Old element: ${s.type}`}{s.hidden || s.adv?.hide[device] ? ' (hidden)' : ''}</div>}
              </div>
            ))}
            {framed && <div className="pointer-events-none"><SiteFooter chrome={chrome} name={site.name} websiteId={websiteId} /></div>}
          </div>
        </main>

        <aside className="w-96 shrink-0 space-y-4 overflow-y-auto border-l p-4">
          <Tabs items={['section', 'page']} value={right} onChange={setRight} />
          {right === 'page' ? <>
            <Tabs items={['general', 'seo']} value={pTab} onChange={setPTab} />
            {pTab === 'general' ? <>
              <Field label="Title" value={meta.title} onChange={setMeta('title')} max={120} />
              <Field label="URL slug" value={meta.slug} onChange={setMeta('slug')} />
              <button type="button" className={btn} onClick={() => setMeta('slug')(slugify(meta.title))}>From title</button>
            </> : <>
              <div className="rounded-lg border p-3 text-sm">
                <p className="text-blue-700">{meta.seoTitle || meta.title}</p>
                <p className="text-green-700">{meta.canonical || `/${meta.slug}`}</p>
                <p className="text-gray-500">{meta.seoDescription || 'No description'}</p>
              </div>
              <Field label="SEO title" value={meta.seoTitle} onChange={setMeta('seoTitle')} max={60} />
              <Field label="Meta description" type="textarea" value={meta.seoDescription} onChange={setMeta('seoDescription')} max={160} />
              <Field label="Canonical URL" value={meta.canonical} onChange={setMeta('canonical')} />
              <Field label="Hide from search engines" type="checkbox" value={meta.noindex} onChange={setMeta('noindex')} />
            </>}
          </> : current?.type !== 'section' ? <p className="text-sm text-gray-500">Select a section</p> : <>
            <Tabs items={['content', 'design', 'advanced']} value={sTab} onChange={setSTab} />
            {sTab === 'content' && Object.entries(current.content).map(([k, v]) => (
              <div key={current.id + k}>
                {k === 'image' ? imageField('image', v, group('content', k))
                  : <Field label={k === 'highlight' ? 'Highlighted words' : k} value={v} onChange={group('content', k)} type={typeof v === 'boolean' ? 'checkbox' : ['heading', 'text', 'items'].includes(k) ? 'textarea' : 'text'} max={['heading', 'highlight'].includes(k) ? 160 : undefined} />}
              </div>
            ))}
            {sTab === 'design' && <>
              <Field label="Background" value={current.design.bg} options={['none', 'color', 'image']} onChange={group('design', 'bg')} />
              {current.design.bg === 'color' && <Field label="Background colour" type="color" value={current.design.bgColor} onChange={group('design', 'bgColor')} />}
              {current.design.bg === 'image' && imageField('Background image', current.design.bgImage, group('design', 'bgImage'))}
              <Field label="Text colour" type="color" value={current.design.color} onChange={group('design', 'color')} />
              <Field label="Font family" value={current.design.font} options={['inherit', 'Arial', 'Georgia', 'Verdana', 'monospace']} onChange={group('design', 'font')} />
              <Field label="Font size" value={current.design.size} options={Object.keys(SIZES)} onChange={group('design', 'size')} />
              <Field label={`Top and bottom padding (${device})`} type="number" value={current.design.pad[device]} onChange={(v) => group('design', 'pad')({ ...current.design.pad, [device]: Number(v) })} />
            </>}
            {sTab === 'advanced' && <>
              <Field label="Hide section" type="checkbox" value={current.hidden} onChange={(v) => update(current.id, { hidden: v })} />
              {Object.keys(WIDTHS).map((d) => <Field key={d} label={`Hide on ${d}`} type="checkbox" value={current.adv.hide[d]} onChange={(v) => group('adv', 'hide')({ ...current.adv.hide, [d]: v })} />)}
              <Field label="Anchor ID" value={current.adv.anchor} onChange={(v) => group('adv', 'anchor')(slugify(v))} />
              <Field label="Custom CSS class" value={current.adv.className} onChange={group('adv', 'className')} />
              {current.adv.attrs.map((a, i) => (
                <div key={i} className="flex gap-2">
                  {['n', 'v'].map((k) => <input key={k} className={input} placeholder={k === 'n' ? 'name' : 'value'} value={a[k]} onChange={(e) => group('adv', 'attrs')(current.adv.attrs.map((x, j) => (j === i ? { ...x, [k]: e.target.value } : x)))} />)}
                </div>
              ))}
              <button type="button" className={btn} onClick={() => group('adv', 'attrs')([...current.adv.attrs, { n: '', v: '' }])}>+ Add data attribute</button>
              </>}
            </>}
          </aside>
        </div>

        {mediaOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[80vh] flex flex-col border border-gray-100">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Media Library</h2>
                <button type="button" onClick={() => setMediaOpen(false)} className="rounded-lg hover:bg-gray-100 px-3 py-1.5 text-sm text-gray-600">Close</button>
              </div>
              <div className="p-4 border-b border-gray-100">
                <input
                  type="text"
                  placeholder="Search media..."
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-[#5048E5] focus:ring-2 focus:ring-indigo-100 outline-none"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                {media.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 text-center">
                    <p className="text-gray-500 text-sm">No media uploaded yet.</p>
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {media
                      .filter((m) => !query || m.originalName.toLowerCase().includes(query.toLowerCase()))
                      .map((m) => (
                        <div
                          key={m.id}
                          className="relative group rounded-xl border border-gray-100 overflow-hidden cursor-pointer hover:border-indigo-300"
                          onClick={() => { mediaTarget.current?.(m.url); setMediaOpen(false); }}
                        >
                          {m.mimeType.startsWith('video/') ? (
                            <div className="aspect-video bg-gray-100 relative overflow-hidden">
                              <img src={m.url} alt={m.originalName} className="w-full h-full object-cover" />
                              <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                                <span className="text-white text-xs font-medium bg-black/60 rounded px-2 py-0.5">Video</span>
                              </div>
                            </div>
                          ) : (
                            <img src={m.url} alt={m.originalName} className="w-full h-32 object-cover" />
                          )}
                          <div className="p-2">
                            <p className="text-xs text-gray-900 truncate">{m.originalName}</p>
                            <p className="text-[10px] text-gray-500">{Math.round(m.size / 1024)} KB</p>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
