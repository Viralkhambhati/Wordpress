'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import DashboardShell from '@/components/DashboardShell';

const iconMap = { star: '★', heart: '♥', check: '✔', user: '👤', settings: '⚙', home: '🏠', phone: '📞', email: '✉' };

const PALETTE = [
  { type: 'logo', label: 'Logo', icon: '◈' },
  { type: 'nav', label: 'Navigation', icon: '☰' },
  { type: 'text', label: 'Text', icon: '¶' },
  { type: 'button', label: 'Button', icon: '▭' },
  { type: 'image', label: 'Image', icon: '▣' },
  { type: 'icon', label: 'Icon', icon: '★' },
  { type: 'container', label: 'Container', icon: '▢' },
];

const card = 'rounded-2xl border border-indigo-100 bg-white shadow-lg shadow-indigo-200/40';
const field = 'mt-1 w-full rounded-lg border border-gray-200 bg-slate-50 px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#5048E5] focus:ring-4 focus:ring-indigo-100';
const label = 'block text-xs font-medium text-gray-600';
const primary = 'rounded-lg bg-[#5048E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4038C9] disabled:opacity-50';
const outline = 'rounded-lg border border-indigo-100 bg-white px-3 py-1.5 text-xs font-medium text-[#5048E5] hover:bg-indigo-50 disabled:opacity-40';
const danger = 'rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-40';

const defaults = (type, menus) => {
  switch (type) {
    case 'logo': return { props: { src: '', alt: 'Logo', height: '48px' }, styles: { display: 'block', height: '48px', width: 'auto' }, children: [], tag: 'div' };
    case 'nav': return { props: { menuId: menus[0]?.id || '', items: [] }, styles: {}, children: [], tag: 'div' };
    case 'text': return { props: { text: 'Text' }, styles: { fontSize: '16px', color: '#111827', lineHeight: '1.6' }, children: [], tag: 'p' };
    case 'button': return { props: { text: 'Button', link: '#' }, styles: { display: 'inline-block', background: '#4f46e5', color: '#fff', padding: '10px 20px', borderRadius: '6px', textDecoration: 'none' }, children: [], tag: 'div' };
    case 'image': return { props: { src: '', alt: 'Image', width: '200px' }, styles: { display: 'block', borderRadius: '4px' }, children: [], tag: 'div' };
    case 'icon': return { props: { name: 'star', size: '24px' }, styles: { fontSize: '24px', color: '#111827' }, children: [], tag: 'span' };
    case 'container': return { props: {}, styles: { padding: '20px', background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', minHeight: '100px' }, children: [], tag: 'div' };
    default: return { props: {}, styles: {}, children: [], tag: 'div' };
  }
};

function Block({ el, menus, selectedId, onSelect }) {
  const { type, props = {}, styles = {}, children = [], tag: Tag = 'div' } = el;
  const hover = styles.hover;
  const cls = `cms-el el-${el.id}`;
  const child = (c) => <Block key={c.id} el={c} menus={menus} selectedId={selectedId} onSelect={onSelect} />;
  const body = () => {
    if (type === 'container') return <div className={cls} style={styles}>{children.map(child)}</div>;
    if (type === 'columns') return (
      <div className={cls} style={{ display: 'flex', gap: styles.gap || '20px', ...styles }}>
        {Array.from({ length: Number(props.cols) || 2 }).map((_, i) => <div key={i} style={{ flex: 1 }}>{children[i] || <div className="rounded border border-dashed border-gray-300 p-4 text-center text-xs text-gray-400">Drop content</div>}</div>)}
      </div>
    );
    if (type === 'nav') {
      const items = menus.find((m) => String(m.id) === String(props.menuId))?.items || [];
      const kids = (id) => items.filter((i) => i.parentId === id);
      const render = (list) => list.map((it) => (
        <li key={it.id} className="group relative">
          <a href={it.url || '#'} className="whitespace-nowrap px-3 py-2 text-sm text-gray-700 hover:text-indigo-700">{it.label || it.url}</a>
          {kids(it.id).length > 0 && <ul className="absolute left-0 top-full hidden min-w-40 rounded-lg border border-gray-100 bg-white p-1 shadow-lg group-hover:block">{render(kids(it.id))}</ul>}
        </li>
      ));
      return <nav className={cls} style={styles}><ul className="flex flex-wrap items-center gap-1">{render(items.filter((i) => !i.parentId))}</ul></nav>;
    }
    if (type === 'logo') return <img className={cls} src={props.src || '/placeholder.svg'} alt={props.alt || 'Logo'} style={{ height: props.height || '48px', width: 'auto', display: 'block', ...styles }} />;
    if (type === 'image') return props.src ? <img className={cls} src={props.src} alt={props.alt || 'Image'} style={{ width: props.width || '200px', ...styles }} /> : <div className={`${cls} flex h-32 w-48 items-center justify-center border border-dashed border-gray-300 text-xs text-gray-400`} style={styles}>No image</div>;
    if (type === 'button') return <a className={cls} href={props.link || '#'} style={styles}>{props.text || 'Button'}</a>;
    if (type === 'icon') return <span className={cls} style={{ fontSize: props.size || '24px', color: styles.color || '#111827', ...styles }}>{iconMap[props.name] || props.name}</span>;
    return <Tag className={cls} style={styles}>{props.text || (type === 'text' ? 'Text' : 'Content')}</Tag>;
  };
  return (
    <div className={`relative ${selectedId === el.id ? 'outline outline-2 outline-[#5048E5]' : ''}`} onClick={(e) => { e.stopPropagation(); onSelect(el.id); }}>
      {hover?.background || hover?.color ? <style>{`.el-${el.id}:hover { ${hover.background ? `background: ${hover.background} !important;` : ''} ${hover.color ? `color: ${hover.color} !important;` : ''} }`}</style> : null}
      {body()}
    </div>
  );
}

const sel = (k, text, options) => ({ k, label: text, type: 'select', options });
const txt = (k, text, type = 'text') => ({ k, label: text, type });
const styleFields = [
  txt('fontFamily', 'Font family'), txt('fontSize', 'Font size'),
  sel('fontWeight', 'Font weight', ['400', '500', '600', '700', '800', '900']),
  txt('color', 'Text color', 'color'),
  sel('textAlign', 'Text align', ['left', 'center', 'right', 'justify']),
  txt('lineHeight', 'Line height'), txt('letterSpacing', 'Letter spacing'),
  sel('textTransform', 'Text transform', ['none', 'uppercase', 'lowercase', 'capitalize']),
  sel('textDecoration', 'Text decoration', ['none', 'underline', 'line-through']),
  txt('background', 'Background color', 'color'), txt('border', 'Border'), txt('borderRadius', 'Border radius'),
  txt('padding', 'Padding'), txt('margin', 'Margin'), txt('width', 'Width'), txt('height', 'Height'), txt('boxShadow', 'Box shadow'),
];

export default function HeaderFooterPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-gray-500">Loading...</div>}>
      <HeaderFooter />
    </Suspense>
  );
}

function HeaderFooter() {
  const { user } = useAuth();
  const { websiteId } = useParams();
  const [tab, setTab] = useState('header');
  const [headers, setHeaders] = useState([]);
  const [footers, setFooters] = useState([]);
  const [pages, setPages] = useState([]);
  const [menus, setMenus] = useState([]);
  const [media, setMedia] = useState([]);
  const [draft, setDraft] = useState(null);
  const [device, setDevice] = useState('desktop');
  const [selectedId, setSelectedId] = useState(null);
  const [panel, setPanel] = useState('content');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const isHeader = tab === 'header';
  const list = isHeader ? headers : footers;
  const setList = isHeader ? setHeaders : setFooters;
  const activeElements = draft ? (device === 'desktop' ? draft.elements : draft.responsive?.[device] || draft.elements) : [];
  const selectedElement = activeElements.find((e) => e.id === selectedId) || null;

  const selectLayout = (layout) => {
    setDraft({ id: layout.id, name: layout.name || (isHeader ? 'Header' : 'Footer'), elements: layout.elements || [], responsive: layout.responsive || {}, isDefault: !!layout.isDefault });
    setSelectedId(null);
    setNotice('');
  };

  const load = async () => {
    const [all, ps, ms, mediaList] = await Promise.all([api.layouts.all(websiteId), api.pages.list(websiteId), api.navigation.list(websiteId), api.media.list(websiteId)]);
    setHeaders(all.headers);
    setFooters(all.footers);
    setPages(ps);
    setMenus(ms);
    setMedia(mediaList);
    const first = (isHeader ? all.headers : all.footers)[0];
    if (first) selectLayout(first);
    else setDraft(null);
  };

  useEffect(() => {
    if (!user) return;
    setError('');
    load().catch((e) => setError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, websiteId, tab]);

  const newLayout = () => {
    setDraft({ id: null, name: `Untitled ${tab}`, elements: [], responsive: {}, isDefault: false });
    setSelectedId(null);
    setDevice('desktop');
    setNotice('');
  };

  const setActive = (next) => setDraft((d) => {
    if (!d) return d;
    if (device === 'desktop') return { ...d, elements: next };
    return { ...d, responsive: { ...(d.responsive || {}), [device]: next } };
  });
  const updateSelected = (updater) => {
    if (!selectedElement) return;
    setActive(activeElements.map((e) => (e.id === selectedId ? { ...e, ...updater(e) } : e)));
  };
  const newId = () => Date.now() + Math.floor(Math.random() * 1000);
  const addElement = (type) => {
    const el = { id: newId(), ...defaults(type, menus) };
    setActive([...activeElements, el]);
    setSelectedId(el.id);
  };
  const deleteSelected = () => {
    if (!selectedElement) return;
    setActive(activeElements.filter((e) => e.id !== selectedId));
    setSelectedId(null);
  };
  const duplicateSelected = () => {
    if (!selectedElement) return;
    const copy = { ...selectedElement, id: newId() };
    setActive([...activeElements, copy]);
    setSelectedId(copy.id);
  };
  const moveSelected = (dir) => {
    if (!selectedElement) return;
    const i = activeElements.findIndex((e) => e.id === selectedId);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= activeElements.length) return;
    const next = [...activeElements];
    [next[i], next[j]] = [next[j], next[i]];
    setActive(next);
  };
  const updateProp = (k, v) => updateSelected((el) => ({ props: { ...el.props, [k]: v } }));
  const updateStyle = (k, v) => updateSelected((el) => ({ styles: { ...el.styles, [k]: v } }));
  const updateHover = (k, v) => updateSelected((el) => ({ styles: { ...el.styles, hover: { ...el.styles.hover, [k]: v } } }));

  const save = async () => {
    if (!draft) return;
    setSaving(true);
    setError('');
    try {
      const payload = { name: draft.name || 'Untitled', elements: draft.elements, responsive: draft.responsive || {} };
      const saved = draft.id
        ? await (isHeader ? api.layouts.updateHeader(websiteId, draft.id, payload) : api.layouts.updateFooter(websiteId, draft.id, payload))
        : await (isHeader ? api.layouts.createHeader(websiteId, payload) : api.layouts.createFooter(websiteId, payload));
      setList((prev) => (draft.id ? prev.map((x) => (x.id === saved.id ? saved : x)) : [...prev, saved]));
      setDraft({ ...saved, elements: saved.elements || payload.elements, responsive: saved.responsive || {} });
      setNotice('Layout saved.');
    } catch (e) { setError(e.message); } finally { setSaving(false); }
  };

  const setDefault = async () => {
    if (!draft?.id) return;
    setError('');
    try {
      const updated = await (isHeader ? api.layouts.setDefaultHeader(websiteId, draft.id) : api.layouts.setDefaultFooter(websiteId, draft.id));
      setList((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
      setDraft((d) => (d ? { ...d, isDefault: true } : d));
      setNotice('Set as default for this website.');
    } catch (e) { setError(e.message); }
  };

  const remove = async () => {
    if (!draft?.id || !window.confirm('Delete this layout? Pages using it will fall back to the default.')) return;
    setError('');
    try {
      if (isHeader) await api.layouts.removeHeader(websiteId, draft.id);
      else await api.layouts.removeFooter(websiteId, draft.id);
      setDraft(null);
      setNotice('Layout deleted.');
      await load();
    } catch (e) { setError(e.message); }
  };

  const setPageOverride = async (page, kind, value) => {
    const hide = value === 'hide';
    const id = hide || value === 'default' ? null : value;
    const body = kind === 'header' ? { hideHeader: hide, headerId: id } : { hideFooter: hide, footerId: id };
    try {
      await api.pages.update(page.id, body);
      setPages((prev) => prev.map((p) => (p.id === page.id ? { ...p, ...body } : p)));
      setNotice('Page header/footer override saved.');
    } catch (e) { setError(e.message); }
  };

  const input = (k, text, area) => {
    const props = { value: selectedElement.props[k] || '', onChange: (e) => updateProp(k, e.target.value), className: field };
    return <label className={label}>{text}{area ? <textarea rows={3} {...props} /> : <input {...props} />}</label>;
  };

  const contentFields = () => {
    if (!selectedElement) return <p className="text-sm text-gray-500">Select an element</p>;
    const type = selectedElement.type;
    return (
      <div className="space-y-3">
        {(type === 'text' || type === 'heading') && input('text', 'Text', true)}
        {type === 'iconbox' && <>{input('title', 'Title')}{input('text', 'Text', true)}</>}
        {(type === 'logo' || type === 'image') && (
          <>
            <label className={label}>From media library
              <select value={media.some((m) => m.url === selectedElement.props.src) ? selectedElement.props.src : '__custom'} onChange={(e) => { if (e.target.value !== '__custom') updateProp('src', e.target.value); }} className={field}>
                <option value="__custom">Custom URL / none</option>
                {media.map((m) => <option key={m.id} value={m.url}>{m.originalName}</option>)}
              </select>
            </label>
            {input('src', 'Image URL')}
            {input('alt', 'Alt text')}
            {type === 'logo' && input('height', 'Height')}
          </>
        )}
        {type === 'nav' && (
          <label className={label}>Navigation menu
            <select value={selectedElement.props.menuId || ''} onChange={(e) => updateProp('menuId', e.target.value)} className={field}>
              {menus.length === 0 && <option value="">No menus yet</option>}
              {menus.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.items?.length || 0} items)</option>)}
            </select>
          </label>
        )}
        {type === 'button' && <>{input('text', 'Button text')}{input('link', 'Link URL')}</>}
        {type === 'icon' && <>{input('name', 'Icon name')}{input('size', 'Size')}</>}
      </div>
    );
  };

  const check = (text, checked, onChange) => (
    <label className="flex items-center gap-2 text-xs text-gray-600"><input type="checkbox" className="accent-[#5048E5]" checked={checked} onChange={(e) => onChange(e.target.checked)} />{text}</label>
  );

  const designFields = () => {
    if (!selectedElement) return <p className="text-sm text-gray-500">Select an element</p>;
    const s = selectedElement.styles;
    return (
      <div className="space-y-3">
        {styleFields.map((f) => {
          const props = { value: s[f.k] || (f.type === 'color' ? '#000000' : ''), onChange: (e) => updateStyle(f.k, e.target.value) };
          return (
            <label key={f.k} className={label}>{f.label}
              {f.type === 'select' ? (
                <select {...props} className={field}>
                  <option value="">Default</option>
                  {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : <input type={f.type} {...props} className={f.type === 'color' ? 'mt-1 h-9 w-full cursor-pointer' : field} />}
            </label>
          );
        })}
        <div className="grid grid-cols-2 gap-2">
          {check('Bold', s.fontWeight === '700', (v) => updateStyle('fontWeight', v ? '700' : '400'))}
          {check('Italic', s.fontStyle === 'italic', (v) => updateStyle('fontStyle', v ? 'italic' : 'normal'))}
          {check('Underline', s.textDecoration === 'underline', (v) => updateStyle('textDecoration', v ? 'underline' : 'none'))}
          {check('Hover bg', Boolean(s.hover?.background), (v) => updateHover('background', v ? '#4f46e5' : undefined))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className={label}>Hover bg<input type="color" value={s.hover?.background || '#4f46e5'} onChange={(e) => updateHover('background', e.target.value)} className="mt-1 h-9 w-full cursor-pointer" /></label>
          <label className={label}>Hover text color<input type="color" value={s.hover?.color || '#ffffff'} onChange={(e) => updateHover('color', e.target.value)} className="mt-1 h-9 w-full cursor-pointer" /></label>
        </div>
      </div>
    );
  };

  const tabClass = (on) => `rounded-lg px-4 py-2 text-sm font-medium ${on ? 'bg-[#5048E5] text-white' : 'bg-white text-gray-600 hover:bg-indigo-50'}`;

  return (
    <DashboardShell websiteId={websiteId}>
      <div className="rounded-3xl bg-gradient-to-br from-[#C7D2FE] via-[#E9D5FF] to-[#BAE6FD] p-3 sm:p-5">
        <div className={`${card} mb-4 flex flex-wrap items-center justify-between gap-3 p-5`}>
          <div>
            <h1 className="text-2xl font-bold text-gray-950">Header & Footer</h1>
            <p className="text-sm text-gray-500">Build reusable headers and footers, set a default, and override them per page.</p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setTab('header')} className={tabClass(isHeader)}>⬒ Header</button>
            <button type="button" onClick={() => setTab('footer')} className={tabClass(!isHeader)}>⬓ Footer</button>
            <Link href={`/preview/${websiteId}`} target="_blank" rel="noopener noreferrer" className={tabClass(false)}>👁 Preview</Link>
          </div>
        </div>

        {error && <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        {notice && <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</div>}

        <div className="grid gap-4 xl:grid-cols-[220px_1fr_300px]">
          <div className={`${card} self-start p-3`}>
            <button type="button" onClick={newLayout} className={`${primary} mb-3 w-full`}>＋ New {tab}</button>
            <p className="px-2 py-1 text-xs font-semibold uppercase tracking-wide text-gray-500">{isHeader ? 'Headers' : 'Footers'}</p>
            {list.map((l) => (
              <button key={l.id} type="button" onClick={() => selectLayout(l)} className={`mb-1 w-full rounded-lg p-2 text-left ${draft?.id === l.id ? 'bg-indigo-100 text-[#5048E5]' : 'hover:bg-indigo-50'}`}>
                <p className="truncate text-sm font-medium">{l.name}</p>
                <p className="text-xs text-gray-500">{l.isDefault ? '★ Default' : `${l.elements?.length || 0} elements`}</p>
              </button>
            ))}
            {list.length === 0 && <p className="p-2 text-sm text-gray-500">No layouts yet.</p>}
          </div>

          <div className={`${card} flex min-w-0 flex-col overflow-hidden`}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100 p-2">
              <div className="flex gap-1">
                {['desktop', 'tablet', 'mobile'].map((d) => (
                  <button key={d} type="button" onClick={() => setDevice(d)} className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize ${device === d ? 'bg-[#5048E5] text-white' : 'text-gray-600 hover:bg-indigo-50'}`}>{d}</button>
                ))}
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={duplicateSelected} disabled={!selectedElement} className={outline}>⧉ Duplicate</button>
                <button type="button" onClick={() => moveSelected(-1)} disabled={!selectedElement} aria-label="Move up" className={outline}>↑</button>
                <button type="button" onClick={() => moveSelected(1)} disabled={!selectedElement} aria-label="Move down" className={outline}>↓</button>
                <button type="button" onClick={deleteSelected} disabled={!selectedElement} className={danger}>✕ Delete</button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-indigo-50/70 p-4">
              <div className={`mx-auto min-h-[420px] rounded-xl bg-white p-6 shadow-md ${device === 'tablet' ? 'max-w-[768px]' : device === 'mobile' ? 'max-w-[390px]' : 'max-w-5xl'}`} onClick={() => setSelectedId(null)}>
                {activeElements.length === 0 ? (
                  <div className="flex h-64 items-center justify-center rounded-lg border-2 border-dashed border-indigo-200 text-sm text-gray-400">Add elements from the panel to build this {tab}.</div>
                ) : activeElements.map((el) => <Block key={el.id} el={el} menus={menus} selectedId={selectedId} onSelect={setSelectedId} />)}
              </div>
            </div>
            <div className="flex flex-wrap gap-2 border-t border-indigo-100 p-3">
              {PALETTE.map((p) => (
                <button key={p.type} type="button" onClick={() => addElement(p.type)} className={outline}><span aria-hidden="true" className="mr-1">{p.icon}</span>{p.label}</button>
              ))}
            </div>
          </div>

          <div className={`${card} self-start`}>
            <div className="flex border-b border-indigo-100">
              {[['content', 'Content'], ['design', 'Design']].map(([k, l]) => (
                <button key={k} type="button" onClick={() => setPanel(k)} className={`flex-1 py-3 text-sm ${panel === k ? 'border-b-2 border-[#5048E5] font-medium text-[#5048E5]' : 'text-gray-500'}`}>{l}</button>
              ))}
            </div>
            <div className="max-h-[32rem] overflow-y-auto p-4">{panel === 'content' ? contentFields() : designFields()}</div>
            <div className="space-y-2 border-t border-indigo-100 p-3">
              <input placeholder="Layout name" aria-label="Layout name" value={draft?.name || ''} onChange={(e) => setDraft((d) => (d ? { ...d, name: e.target.value } : d))} className={field} />
              <button type="button" onClick={save} disabled={saving || !draft} className={`${primary} w-full`}>{saving ? 'Saving...' : 'Save layout'}</button>
              {draft?.id ? (
                <button type="button" onClick={setDefault} disabled={draft.isDefault} className={`${outline} w-full`}>★ Set as default</button>
              ) : <p className="text-xs text-gray-500">Save to create this {tab}.</p>}
              {draft?.id && <button type="button" onClick={remove} className={`${danger} w-full`}>Delete {tab}</button>}
            </div>
          </div>
        </div>

        <div className={`${card} mt-4 overflow-x-auto p-4`}>
          <h2 className="text-lg font-semibold text-gray-900">Page overrides</h2>
          <p className="mb-3 text-sm text-gray-500">Choose a default header/footer, a specific layout, or hide it for each page.</p>
          <table className="w-full text-left text-sm">
            <thead className="bg-indigo-50 text-xs uppercase tracking-wide text-indigo-900">
              <tr><th className="p-3">Page</th><th className="p-3">{isHeader ? 'Header' : 'Footer'}</th></tr>
            </thead>
            <tbody>
              {pages.map((p) => (
                <tr key={p.id} className="border-t border-gray-100">
                  <td className="p-3 font-medium text-gray-900">{p.title}<span className="ml-2 text-xs text-gray-500">/{p.slug}</span></td>
                  <td className="p-3">
                    <select
                      value={isHeader ? (p.hideHeader ? 'hide' : p.headerId ? String(p.headerId) : 'default') : (p.hideFooter ? 'hide' : p.footerId ? String(p.footerId) : 'default')}
                      onChange={(e) => setPageOverride(p, tab, e.target.value)}
                      className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm"
                    >
                      <option value="default">Default {tab}</option>
                      <option value="hide">Hide {tab}</option>
                      {list.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
              {pages.length === 0 && <tr><td className="p-3 text-gray-500">No pages yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}