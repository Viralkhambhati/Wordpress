'use client';

import { ANIMATIONS } from '@/components/animations';
import Skeleton from '@/components/Skeleton';
import { Suspense, useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { SiteFrame, renderElement } from '@/components/PublicSite';
import { useDialog } from '@/components/Dialog';
import { themeCss } from '@/components/theme';
import Section, { KINDS, createSection, getSize, setSize, boxStyle, WRAPS } from '@/components/Sections';
import { ListField, OPTIONS } from '@/components/ContentFields';
import { Type, FormInput, Image as ImageIcon, Layout, Sparkles, Code, Briefcase, MousePointerClick, Layers, Plus, Square, FileText, Palette, Settings, SlidersHorizontal, Search, Globe, LayoutTemplate, Monitor, Tablet, Smartphone, Move, Lock, LockOpen, Copy, Trash2, ArrowUp, ArrowDown, ArrowLeft, Eye, EyeOff, GripVertical, Undo2, Redo2, Save, Columns2 } from 'lucide-react';
import IconPicker from '@/components/IconPicker';
import DesignPanel from '@/components/DesignPanel';
import RichField from '@/components/RichField';
import { useToast } from '@/components/Toast';

const input = 'w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900';
const btn = 'rounded-lg border border-gray-200 px-3 py-1.5 text-sm hover:bg-gray-50 disabled:opacity-40';
// desktop uses the real window width; tablet must stay between 769 and 1024
const WIDTHS = { desktop: 1280, tablet: 820, mobile: 390 };
const flatten = (list) => (list || []).flatMap((s) => [s, ...flatten(s.children || [])]);
// fn returns the replacement array for the matching node
const edit = (list, id, fn) => (list || []).flatMap((s, i) => (s.id === id ? fn(s, i, list) : [s.children ? { ...s, children: edit(s.children, id, fn) } : s]));
const reId = (s) => ({ ...s, id: crypto.randomUUID(), ...(s.children && { children: s.children.map(reId) }) });
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const TAB_ICONS = { add: Plus, layers: Layers, section: Square, page: FileText, content: Type, design: Palette, advanced: Settings, general: SlidersHorizontal, seo: Search, website: Globe, structure: LayoutTemplate, desktop: Monitor, tablet: Tablet, mobile: Smartphone };

function Tabs({ items, value, onChange }) {
  return (
    <div className="flex gap-1 rounded-xl bg-gray-100 p-1">
      {items.map((t) => { const Icon = TAB_ICONS[t]; return <button key={t} type="button" onClick={() => onChange(t)} className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-sm capitalize ${value === t ? 'bg-white font-medium shadow-sm' : 'text-gray-500'}`}>{Icon && <Icon size={15} aria-hidden="true" />}{t}</button>; })}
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
  return <Suspense fallback={<Skeleton />}><Builder /></Suspense>;
}

function Builder() {
  const { websiteId } = useParams();
  const router = useRouter();
  const { user, loading } = useAuth();
  const dialog = useDialog();
  const toast = useToast();
  const [viewport, setViewport] = useState({ w: WIDTHS.desktop, h: 800 });
  const [area, setArea] = useState(null);
  const [areaWidth, setAreaWidth] = useState(0);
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
  const [openGroups, setOpenGroups] = useState(new Set());

  const [panels, setPanels] = useState({ left: null, right: null });
  const panelClass = (k) => (panels[k] === null ? 'hidden lg:flex' : panels[k] ? 'flex' : 'hidden');
  const togglePanel = (k) => setPanels((p) => {
    const open = !(p[k] ?? window.innerWidth >= 1024);
    const other = k === 'left' ? 'right' : 'left';
    return { ...p, [k]: open, ...(open && window.innerWidth < 1024 && { [other]: false }) };
  });
  const [busy, setBusy] = useState(false);
  const [site, setSite] = useState(null);
  const [media, setMedia] = useState([]);
  const [mediaOpen, setMediaOpen] = useState(false);
  const mediaTarget = useRef(null);
  const [drag, setDrag] = useState(null);
  const [delta, setDelta] = useState({ dx: 0, dy: 0, dropIndex: null, dropY: null });
  const [draft, setDraft] = useState(null);
  const [hoverId, setHoverId] = useState(null);
  const dragRef = useRef(null);
  const deltaRef = useRef(delta);
  const draftRef = useRef(draft);
  const canvasRef = useRef(null);

  useEffect(() => {
    const apply = () => setViewport({ w: Math.max(1025, document.documentElement.clientWidth), h: window.innerHeight });
    apply();
    window.addEventListener('resize', apply);
    return () => window.removeEventListener('resize', apply);
  }, []);

  useEffect(() => {
    if (!area) return;
    const observer = new ResizeObserver(([entry]) => setAreaWidth(entry.contentRect.width));
    observer.observe(area);
    return () => observer.disconnect();
  }, [area]);

  // the canvas keeps the real screen width and is only zoomed to fit
  const canvasWidth = device === 'desktop' ? viewport.w : WIDTHS[device];
  const scale = areaWidth ? Math.min(1, areaWidth / canvasWidth) : 1;

  useEffect(() => { deltaRef.current = delta; draftRef.current = draft; }, [delta, draft]);

  useEffect(() => {
    if (!user) return;
    const qs = new URLSearchParams(window.location.search);
    api.pages.list(websiteId).then(async (pages) => {
      const p = pages.find((x) => x.id === qs.get('page')) || pages.find((x) => x.isHomepage) || pages[0]
        || await api.pages.create({ websiteId, title: 'Home' });
    const sections = [...(p.layout?.elements || [])];
    const image = qs.get('insertImage');
    if (image) { const s = createSection('imageText'); s.content.image = image; sections.push(s); }
    const first = { sections, meta: { title: p.title, slug: p.slug, seoTitle: p.seoTitle || '', seoDescription: p.seoDescription || '', canonical: p.globalStyles?.canonical || '', noindex: !!p.globalStyles?.noindex } };
    setSite(await api.public.preview(websiteId, p.slug));
    setPage(p);
    setHist({ list: [first], i: 0 });
    setSaved(image ? null : first);
    api.media.list(websiteId).then(setMedia).catch(() => {});
    }).catch((e) => dialog.alert(e.message));
  }, [user, websiteId]);

  const doc = hist.list[hist.i];
  const { sections, meta } = doc;
  const dirty = saved !== doc;
  const current = flatten(sections).find((s) => s.id === selected);

  const commit = (patch) => setHist((h) => ({ list: [...h.list.slice(0, h.i + 1), { ...h.list[h.i], ...patch }], i: h.i + 1 }));
  const setSections = (next) => commit({ sections: next });
  const setMeta = (k) => (v) => commit({ meta: { ...meta, [k]: v } });
  const update = (id, patch) => setSections(edit(sections, id, (s) => [{ ...s, ...patch }]));

  const findContainer = (list, id, parent = null) => {
    for (const s of list) {
      if (s.id === id) return { parent, list };
      if (s.children) {
        const found = findContainer(s.children, id, s);
        if (found) return found;
      }
    }
    return null;
  };

  const moveInList = (list, id, to) => {
    const from = list.findIndex((s) => s.id === id);
    if (from < 0) return list;
    const next = [...list];
    const [node] = next.splice(from, 1);
    let insert = to;
    if (from < to) insert -= 1;
    next.splice(Math.max(0, Math.min(next.length, insert)), 0, node);
    return next;
  };

  const startMove = (e, s) => {
    if (s.locked) return;
    e.preventDefault();
    e.stopPropagation();
    const container = findContainer(sections, s.id);
    dragRef.current = {
      mode: 'move',
      scale,
      startX: e.clientX,
      startY: e.clientY,
      id: s.id,
      parentId: container?.parent?.id ?? null,
      list: container?.list ?? sections,
      index: container?.list.findIndex((x) => x.id === s.id) ?? -1,
    };
    setDrag(dragRef.current);
    setDelta({ dx: 0, dy: 0, dropIndex: null, dropY: null });
    setDraft(null);
  };

  const startResize = (e, s, direction) => {
    if (s.locked) return;
    e.preventDefault();
    e.stopPropagation();
    const el = e.currentTarget.closest('[data-section-id]');
    const rect = el.getBoundingClientRect();
    // the element that percentage widths are measured against
    const inWrap = WRAPS.includes(findContainer(sections, s.id)?.parent?.kind);
    const parentW = (inWrap ? el.parentElement.parentElement : el.parentElement).getBoundingClientRect().width;
    const sz = getSize(s.design, device);
    dragRef.current = {
      mode: 'resize',
      scale,
      parentW: parentW / scale,
      id: s.id,
      direction,
      startX: e.clientX,
      startY: e.clientY,
      startWd: rect.width / scale,
      startHd: rect.height / scale,
      startML: Number(sz.marginLeft) || 0,
      minW: parseFloat(sz.minWidth) || 40,
      maxW: parseFloat(sz.maxWidth) || parentW,
      minH: parseFloat(sz.minHeight) || 40,
      maxH: parseFloat(sz.maxHeight) || Infinity,
      aspect: !!s.design?.aspect,
    };
    setDrag(dragRef.current);
    setDelta({ dx: 0, dy: 0, dropIndex: null, dropY: null });
    setDraft(null);
  };

  useEffect(() => {
    if (!drag) return;
    const onMove = (e) => {
      const d = dragRef.current;
      if (!d) return;
      const dx = (e.clientX - d.startX) / d.scale;
      const dy = (e.clientY - d.startY) / d.scale;
      if (d.mode === 'move') {
        const scope = d.parentId ? (document.querySelector(`[data-section-id="${d.parentId}"]`)?.closest('[data-section-id]') ?? document) : document;
        // same order as d.list; hidden sections have no element
        const els = d.list.map((s) => scope.querySelector?.(`[data-section-id="${s.id}"]`));
        let idx = d.list.length;
        let dropY = null;
        for (let i = 0; i < els.length; i += 1) {
          if (!els[i] || d.list[i].id === d.id) continue;
          const r = els[i].getBoundingClientRect();
          if (e.clientY < r.top || (e.clientY < r.bottom && e.clientX < r.left + r.width / 2)) { idx = i; dropY = r.top; break; }
        }
        const shown = els.filter(Boolean);
        if (dropY == null && shown.length) dropY = shown[shown.length - 1].getBoundingClientRect().bottom;
        const canvas = canvasRef.current?.getBoundingClientRect();
        setDelta({
          dx, dy, dropIndex: idx,
          dropY: canvas && dropY != null ? Math.round((dropY - canvas.top) / d.scale) : null,
          guideX: canvas ? Math.round((e.clientX - canvas.left) / d.scale) : null,
          guideY: canvas ? Math.round((e.clientY - canvas.top) / d.scale) : null,
        });
      } else {
        let w = d.startWd;
        let h = d.startHd;
        const dir = d.direction;
        if (dir.includes('e')) w += dx;
        if (dir.includes('w')) w -= dx;
        if (dir.includes('s')) h += dy;
        if (dir.includes('n')) h -= dy;
        if (d.aspect) {
          if (/[ew]/.test(dir)) h = w * (d.startHd / d.startWd);
          else w = h * (d.startWd / d.startHd);
        }
        w = Math.max(d.minW, Math.min(d.maxW, w));
        h = Math.max(d.minH, Math.min(d.maxH, h));
        const patch = {};
        if (/[ew]/.test(dir) || d.aspect) {
          // saved as % so rows look the same on every screen; snap to common fractions
          const pct = Math.min(100, (w / d.parentW) * 100);
          const snap = [25, 33.33, 50, 66.66, 75, 100].find((v) => Math.abs(v - pct) < 2);
          patch.width = `${snap ?? Math.round(pct * 100) / 100}%`;
        }
        if (/[ns]/.test(dir) || d.aspect) patch.height = `${Math.round(h)}px`;
        if (dir.includes('w')) patch.marginLeft = Math.max(0, Math.round(d.startML + d.startWd - w));
        setDraft(edit(sections, d.id, (s) => ({ ...s, design: setSize(s.design, device, patch) })));
        setDelta({ dx, dy, dropIndex: null, dropY: null });
      }
    };
    const finish = () => {
      const d = dragRef.current;
      if (!d) return;
      const currentDelta = deltaRef.current;
      const currentDraft = draftRef.current;
      if (d.mode === 'move') {
        let list = d.list;
        const to = currentDelta.dropIndex ?? d.index;
        if (to !== d.index) list = moveInList(list, d.id, to);
        const dx = currentDelta.dx || 0;
        if (Math.abs(dx) > 8 && (to === d.index || to === d.index + 1)) list = edit(list, d.id, (s) => ({ ...s, design: setSize(s.design, device, { marginLeft: Math.max(0, Math.round(Number(getSize(s.design, device).marginLeft || 0) + dx)) }) }));
        const next = d.parentId ? edit(sections, d.parentId, (p) => ({ ...p, children: list })) : list;
        if (list !== d.list) setSections(next);
      } else if (currentDraft) {
        setSections(currentDraft);
      }
      setDrag(null);
      setDraft(null);
      setDelta({ dx: 0, dy: 0, dropIndex: null, dropY: null });
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', finish);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', finish);
      window.removeEventListener('pointercancel', finish);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drag]);

  const group = (name, k) => (v) => update(current.id, { [name]: { ...current[name], [k]: v } });
  const select = (id) => { setSelected(id); setRight('section'); };
  const move = (from, to) => {
    if (from < 0 || to < 0 || to >= sections.length) return;
    const next = [...sections];
    next.splice(to, 0, ...next.splice(from, 1));
    setSections(next);
  };
  const add = (kind) => {
    const s = createSection(kind);
    setSections(current?.children ? edit(sections, current.id, (p) => [{ ...p, children: [...p.children, s] }]) : [...sections, s]);
    if (!current?.children || s.children) select(s.id);
  };
  const shift = (list, id, by) => {
    const i = list.findIndex((s) => s.id === id);
    if (i < 0) return list.map((s) => (s.children ? { ...s, children: shift(s.children, id, by) } : s));
    const next = [...list];
    if (i + by >= 0 && i + by < next.length) next.splice(i + by, 0, ...next.splice(i, 1));
    return next;
  };
  const duplicate = (s) => setSections(edit(sections, s.id, (x) => [x, reId(x)]));

  const removeSection = async (id) => {
    if (await dialog.confirm({ title: 'Delete section?', message: 'You can bring it back with Undo.', ok: 'Delete', danger: true })) setSections(edit(sections, id, () => []));
  };
  const HANDLE = 'absolute z-30 flex items-center justify-center bg-blue-600 text-white shadow-md hover:bg-blue-700 select-none touch-none';
  const resizeHandles = (s) => {
    if (selected !== s.id || s.locked) return null;
    const pos = 'rounded-sm';
    return (
      <>
        {[['n', 'left-1/2 -top-1.5 -translate-x-1/2 cursor-ns-resize', 'h-3 w-2'], ['s', 'left-1/2 -bottom-1.5 -translate-x-1/2 cursor-ns-resize', 'h-3 w-2'], ['w', '-left-1.5 top-1/2 -translate-y-1/2 cursor-ew-resize', 'w-3 h-2'], ['e', '-right-1.5 top-1/2 -translate-y-1/2 cursor-ew-resize', 'w-3 h-2'], ['nw', '-left-1.5 -top-1.5 cursor-nwse-resize', 'w-3 h-3'], ['ne', '-right-1.5 -top-1.5 cursor-nesw-resize', 'w-3 h-3'], ['sw', '-left-1.5 -bottom-1.5 cursor-nesw-resize', 'w-3 h-3'], ['se', '-right-1.5 -bottom-1.5 cursor-nwse-resize', 'w-3 h-3']].map(([dir, cls, dim]) => (
          <div key={dir} className={`${HANDLE} ${pos} ${cls} ${dim}`} style={{ touchAction: 'none' }} onPointerDown={(e) => startResize(e, s, dir)} title={`Resize ${dir}`} />
        ))}
      </>
    );
  };

  const toolbar = (s) => {
    if (selected !== s.id) return null;
    const applySize = (patch) => update(s.id, { design: setSize(s.design, device, patch) });
    return (
      <div className="absolute bottom-full left-0 z-40 mb-2 flex w-max max-w-xl flex-wrap items-center gap-1 rounded-lg border border-blue-200 bg-white px-2 py-1.5 text-sm text-gray-900 shadow-xl" style={{ zoom: 1 / scale }}>
        <button type="button" title="Move" className="rounded px-2 py-1 text-xs hover:bg-blue-50" onPointerDown={(e) => startMove(e, s)}><Move size={14} className="inline align-[-2px]" aria-hidden="true" /> Move</button>
        <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={!!s.design?.aspect} onChange={(e) => update(s.id, { design: { ...s.design, aspect: e.target.checked } })} />Ratio</label>
        <button type="button" title="Reset size" className="rounded px-2 py-1 text-xs hover:bg-blue-50" onClick={() => applySize({ width: '', height: '', marginLeft: 0 })}>Reset size</button>
        <button type="button" title={s.locked ? 'Unlock' : 'Lock'} onClick={() => update(s.id, { locked: !s.locked })} className={`rounded px-2 py-1 text-xs ${s.locked ? 'bg-amber-100 text-amber-800' : 'hover:bg-blue-50'}`}>{s.locked ? <><LockOpen size={14} className="inline" /> Unlock</> : <><Lock size={14} className="inline" /> Lock</>}</button>
        <button type="button" title="Duplicate" onClick={() => duplicate(s)} className="rounded px-2 py-1 text-xs hover:bg-blue-50"><Copy size={14} className="inline align-[-2px]" aria-hidden="true" /> Duplicate</button>
        <button type="button" title="Delete" onClick={() => removeSection(s.id)} className="rounded px-2 py-1 text-xs hover:bg-red-50 text-red-600"><Trash2 size={14} className="inline align-[-2px]" aria-hidden="true" /> Delete</button>
      </div>
    );
  };

  const dropIndicator = () => {
    if (drag?.mode !== 'move' || delta.dropY == null) return null;
    return <div className="pointer-events-none absolute left-0 right-0 z-20 h-1 bg-blue-600" style={{ top: delta.dropY }} />;
  };

  const d_list = draft || sections;

  async function save(status = page.status) {
    setBusy(true);
    try {
      const { canonical, noindex, ...fields } = meta;
      const p = await api.pages.update(page.id, { ...fields, status, layout: { elements: sections }, globalStyles: { ...page.globalStyles, canonical, noindex } });
      setPage(p);
      setSaved(doc);
      setBusy(false);
      toast('Page saved.', 'success');
      return p;
    } catch (e) { dialog.alert(e.message); }
    setBusy(false);
  }

async function preview() {
    const url = (slug) => `${window.location.origin}/preview/${websiteId}/${slug}`;
    if (!dirty) return window.open(url(page.slug), '_blank');
    const message = page.status === 'published' ? 'This page is published, so saving also updates the live website.' : 'Preview shows the saved version of the page.';
    const tab = window.open('', '_blank');
    if (!(await dialog.confirm({ title: 'Save before preview?', message, ok: 'Save and preview' }))) { tab?.close(); return; }
    const p = await save();
    if (!p) tab?.close();
    else if (tab) tab.location.href = url(p.slug);
}

  async function upload(file, done) {
    if (!file) return;
    const form = new FormData();
    form.append('websiteId', websiteId);
    form.append('image', file);
    try { done((await api.media.upload(form)).url); } catch (e) { dialog.alert(e.message); }
  }

  if (!user || !page || !site) return <Skeleton />;

  const settings = { ...site.settings, websiteId };
  const leave = async (href) => {
    if (!dirty || await dialog.confirm({ title: 'Leave without saving?', message: 'Your unsaved changes will be lost.', ok: 'Leave', danger: true })) router.push(href);
  };
  const headerFrame = (node) => <div title="Click to edit header and footer" onClickCapture={(e) => { e.preventDefault(); e.stopPropagation(); leave(`/header-footer/${websiteId}`); }}>{node}</div>;
  const footerFrame = (node) => <div className="pointer-events-none">{node}</div>;
  const actions = (s) => (
    <span className="flex gap-1 text-gray-700">
      {[[<ArrowUp size={14} />, 'Move up', () => setSections(shift(sections, s.id, -1))], [<ArrowDown size={14} />, 'Move down', () => setSections(shift(sections, s.id, 1))], [<Copy size={14} />, 'Duplicate', () => duplicate(s)], [s.hidden ? <EyeOff size={14} /> : <Eye size={14} />, 'Show or hide', () => update(s.id, { hidden: !s.hidden })], [<Trash2 size={14} />, 'Delete', () => removeSection(s.id)]].map(([icon, title, run]) => (
        <button key={title} type="button" title={title} onClick={(e) => { e.stopPropagation(); run(); }} className="rounded bg-white px-1.5 shadow-sm">{icon}</button>
      ))}
    </span>
  );
  const layerDrag = (i) => ({
    draggable: true,
    onDragStart: (e) => e.dataTransfer.setData('text/plain', i),
    onDragOver: (e) => e.preventDefault(),
    onDrop: (e) => { e.preventDefault(); const from = e.dataTransfer.getData('text/plain'); if (from !== '') move(Number(from), i); },
  });
  const wrap = (child, node) => sectionCard(child, node);
  const sectionCard = (s, node) => {
    const selectedHere = selected === s.id;
    const dragging = drag?.id === s.id && drag.mode === 'move';
    const parentId = findContainer(sections, s.id)?.parent?.id ?? 'root';
    const live = flatten(d_list).find((x) => x.id === s.id) || s;
    const inWrap = WRAPS.includes(findContainer(sections, s.id)?.parent?.kind);
    const size = getSize(live.design, device);
    const px = (v) => (/^\d+(\.\d+)?$/.test(v) ? `${v}px` : v);
    const style = { ...(inWrap ? { width: '100%' } : boxStyle(live.design, device)), ...(size.minWidth && { minWidth: px(size.minWidth) }), ...(size.maxWidth && { maxWidth: `min(100%, ${px(size.maxWidth)})` }), ...(dragging && { transform: `translate(${delta.dx}px, ${delta.dy}px)`, zIndex: 50 }) };
    return (
      <div key={s.id} data-section-id={s.id} data-parent-id={parentId} className={`relative flow-root ${selectedHere ? 'ring-2 ring-blue-500' : ''}`} style={style}
        onPointerEnter={() => setHoverId(s.id)} onPointerLeave={() => setHoverId((h) => (h === s.id ? null : h))}
        onClickCapture={(e) => { if (e.target.closest('a')) e.preventDefault(); }}
        onClick={() => select(s.id)}>
        {selectedHere && toolbar(s)}
        {resizeHandles(s)}
        {(!s.locked && (selectedHere || hoverId === s.id)) && (
          <div className="absolute -left-3 -top-3 z-30 flex h-6 w-6 cursor-grab items-center justify-center rounded-md bg-blue-600 text-xs text-white shadow-md select-none" style={{ touchAction: 'none' }} onPointerDown={(e) => startMove(e, s)} title="Drag to move"><GripVertical size={14} /></div>
        )}
        {node}
      </div>
    );
  };
    const layer = (s, i, depth) => (
      <div key={s.id} style={{ marginLeft: depth * 12 }} className="space-y-2">
        <div {...(depth ? {} : layerDrag(i))} onClick={() => select(s.id)} className={`flex cursor-pointer items-center justify-between rounded-lg border p-2 text-sm ${selected === s.id ? 'border-blue-500 bg-blue-50' : ''}`}>
          <span>{KINDS[s.kind]?.label || s.type}</span>{actions(s)}
        </div>
        {s.children?.map((c, n) => layer(c, n, depth + 1))}
      </div>
    );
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
      <header className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3">
        <div className="flex items-center gap-5">
          <Link href={`/pages/${websiteId}`} onClick={(e) => { e.preventDefault(); leave(`/pages/${websiteId}`); }}><ArrowLeft size={16} className="inline align-[-2px]" aria-hidden="true" /> Pages</Link>
          <div>
            <p className="font-semibold">{meta.title} <span className={`ml-2 rounded-full border px-2 text-xs ${page.status === 'published' ? 'border-green-200 bg-green-50 text-green-700' : 'text-gray-500'}`}>{page.status}</span></p>
            <p className="text-sm text-gray-500">/{meta.slug}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" role="toggle" aria-pressed={panels.left === null || panels.left === true} onClick={() => togglePanel('left')} className={`rounded-lg px-3 py-2 text-sm flex items-center gap-2 ${panels.left === null || panels.left === true ? 'bg-black text-white' : 'text-gray-600 hover:bg-gray-100'}`}><Plus size={14} /> Add</button>
          <button type="button" role="toggle" aria-pressed={panels.right === null || panels.right === true} onClick={() => togglePanel('right')} className={`rounded-lg px-3 py-2 text-sm flex items-center gap-2 ${panels.right === null || panels.right === true ? 'bg-black text-white' : 'text-gray-600 hover:bg-gray-100'}`}><SlidersHorizontal size={14} /> Settings</button>
          <div className="flex gap-1" role="tablist" aria-label="Device view">
            {[['desktop', Monitor], ['tablet', Tablet], ['mobile', Smartphone]].map(([name, Icon]) => (
              <button key={name} type="button" role="tab" aria-pressed={device === name} onClick={() => setDevice(name)} className={`rounded-lg px-2 py-2 text-sm ${device === name ? 'bg-black text-white' : 'text-gray-600 hover:bg-gray-100'}`}><Icon size={14} /></button>
            ))}
          </div>
          <button type="button" className={btn} disabled={!hist.i} onClick={() => setHist((h) => ({ ...h, i: h.i - 1 }))} title="Undo"><Undo2 size={16} /></button>
          <button type="button" className={btn} disabled={hist.i === hist.list.length - 1} onClick={() => setHist((h) => ({ ...h, i: h.i + 1 }))} title="Redo"><Redo2 size={16} /></button>
          <button type="button" className={btn} disabled={busy} onClick={preview}><Eye size={14} className="inline align-[-2px]" aria-hidden="true" /> Preview</button>
          <button type="button" className={btn} disabled={busy || !dirty} onClick={() => save()}><Save size={14} className="inline align-[-2px]" aria-hidden="true" /> {busy ? 'Saving...' : 'Save'}</button>
          <button type="button" className={page.status === 'published' ? 'rounded-lg bg-red-600 px-4 py-1.5 text-sm text-white hover:bg-red-700' : 'rounded-lg bg-indigo-600 px-4 py-1.5 text-sm text-white hover:bg-indigo-700'} disabled={busy} onClick={() => save(page.status === 'published' ? 'draft' : 'published')}>{page.status === 'published' ? 'Unpublish' : 'Publish'}</button>
        </div>
      </header>

      <div className="relative flex min-h-0 flex-1">
        <aside className={`${panelClass('left')} w-80 max-w-[85vw] shrink-0 flex-col border-r bg-white p-4 max-lg:absolute max-lg:inset-y-0 max-lg:left-0 max-lg:z-50 max-lg:shadow-xl`}>
          <Tabs items={['add', 'layers']} value={left} onChange={setLeft} />
          {/* <p className="text-xs text-gray-500">{current?.children ? `Adding inside: ${KINDS[current.kind].label}` : 'Adding to the page'}</p> */}
              {current && <button type="button" className={btn} onClick={() => setSelected(null)}>Deselect (add to page)</button>}
          <div className="mt-3 flex-1 overflow-y-auto space-y-3">
            {left === 'add' ? <>
              
              <input className={input} placeholder="Search sections..." value={query} onChange={(e) => setQuery(e.target.value)} />
              {Object.entries(Object.entries(KINDS).reduce((acc, [key, k]) => { const g = k.group || 'Other'; (acc[g] = acc[g] || []).push([key, k]); return acc; }, {})).map(([group, items]) => {
                const isOpen = openGroups.has(group);
                const toggle = (e) => { e.stopPropagation(); setOpenGroups((prev) => { const next = new Set(prev); next.has(group) ? next.delete(group) : next.add(group); return next; }); };
                const visible = items.filter(([, k]) => k.label.toLowerCase().includes(query.toLowerCase()));
                const shouldOpen = Boolean(query) && visible.length > 0;
                return (
                  <div key={group} className="space-y-2">
                    <button type="button" onClick={toggle} className="flex items-center gap-2 w-full text-left px-2 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-sm" aria-expanded={isOpen || shouldOpen}>
                      {group === 'Basic' ? <Type size={13} /> : group === 'Form' ? <FormInput size={13} /> : group === 'Gallery & Media' ? <ImageIcon size={13} /> : group === 'Layout' ? <Layout size={13} /> : group === 'Content' ? <Sparkles size={13} /> : group === 'Interactive' ? <MousePointerClick size={13} /> : group === 'Business' ? <Briefcase size={13} /> : group === 'Advanced' ? <Code size={13} /> : <Layers size={13} />}
                      <span className="font-semibold uppercase text-gray-600">{group}</span>
                      <span className={`ml-auto text-xs ${(isOpen || shouldOpen) ? 'rotate-180' : ''}`}>▾</span>
                    </button>
                    {(isOpen || shouldOpen) && visible.map(([key, k]) => (
                      <button key={key} type="button" onClick={() => add(key)} className="block w-full rounded-xl border p-4 text-left hover:border-black"><b className="font-medium">{k.label}</b><span className="block text-sm text-gray-500">{k.hint}</span></button>
                    ))}
                </div>
              );})}
            </> : <div>{sections.map((s, i) => layer(s, i, 0))}</div>}
          </div>
        </aside>

        <main className="min-w-0 flex-1 overflow-auto bg-gray-50 p-4">
          <div className="mx-auto mb-4 w-56"><Tabs items={['website', 'structure']} value={view} onChange={setView} /></div>
          <div ref={setArea}>
            <style>{themeCss(settings.globalStyles, device)}</style>
            <div ref={canvasRef} className="relative mx-auto outline outline-1 outline-gray-200" style={{ width: canvasWidth, zoom: scale }}>
              {drag?.mode === 'move' && delta.guideX != null && delta.guideY != null && (
                <div className="pointer-events-none absolute z-40" style={{ left: delta.guideX, top: delta.guideY }}>
                  <div className="h-px w-12 bg-blue-500" />
                  <div className="h-12 w-px bg-blue-500" />
                </div>
              )}
              {dropIndicator()}
              <SiteFrame data={{ ...site, settings, base: undefined }} device={device} minHeight={viewport.h} wrapHeader={headerFrame} wrapFooter={footerFrame}>
                {!d_list.length && <p className="w-full p-10 text-center text-gray-400">Add a section from the left panel</p>}
                {d_list.map((s) => {
                  const hidden = s.hidden || s.adv?.hide?.[device];
                  if (view === 'website') {
                    if (hidden) return null;
                    return sectionCard(s, s.type === 'section'
                      ? <Section section={s} device={device} websiteId={websiteId} wrap={wrap} />
                      : renderElement(s, site.navigation, settings));
                  }
                  return sectionCard(s, <div className="m-2 rounded-lg border border-dashed p-6 text-sm text-gray-500">{KINDS[s.kind]?.label || `Old element: ${s.type}`}{hidden ? ' (hidden)' : ''}</div>);
                })}
              </SiteFrame>
            </div>
          </div>
        </main>

        <aside className={`${panelClass('right')} w-96 max-w-[85vw] shrink-0 flex-col gap-4 overflow-y-auto border-l bg-white p-4 max-lg:absolute max-lg:inset-y-0 max-lg:right-0 max-lg:z-50 max-lg:shadow-xl`}>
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
            <div className="space-y-2 rounded-xl border p-3">
              <label className="block space-y-1 text-sm">Animation (Preview / Publish)
                <select className={input} value={current.adv.anim || 'none'} onChange={(e) => group('adv', 'anim')(e.target.value)}>
                  {Object.entries(ANIMATIONS).map(([key, a]) => <option key={key} value={key}>{a.label}</option>)}
                </select>
              </label>
              {current.adv.anim && current.adv.anim !== 'none' && [['animDuration', 'Duration (seconds)'], ['animDelay', 'Delay (seconds)']].map(([k, label]) => <Field key={k} label={label} type="number" value={current.adv[k]} onChange={group('adv', k)} />)}
            </div>
            <Tabs items={['content', 'design', 'advanced']} value={sTab} onChange={setSTab} />
            {sTab === 'content' && Object.entries({ ...KINDS[current.kind]?.content, ...current.content }).map(([k, v]) => {
              const set = (value) => update(current.id, { content: { ...KINDS[current.kind]?.content, ...current.content, [k]: value } });
              return (
                <div key={current.id + k}>
                  {['image', 'before', 'after'].includes(k) ? imageField(k, v, set)
                    : k === 'items' ? <ListField kind={current.kind} value={v} onChange={set} inputClass={input} btnClass={btn} upload={upload} pick={(done) => { mediaTarget.current = done; setMediaOpen(true); }} />
                    : k === 'icon' ? <IconPicker value={v} onChange={set} />
                    : ['heading', 'text'].includes(k) && current.kind !== 'tooltip' ? <RichField label={current.kind === 'heading' ? 'Heading' : k} value={v} onChange={set} />
                    : <Field label={k === 'highlight' ? 'Highlighted words' : k} value={v} onChange={set} options={OPTIONS[k]} type={typeof v === 'boolean' ? 'checkbox' : k === 'color' ? 'color' : k === 'date' ? 'datetime-local' : ['heading', 'text', 'code'].includes(k) ? 'textarea' : 'text'} />}
                </div>
              );
            })}
            {sTab === 'design' && <DesignPanel key={current.id} design={current.design} device={device} setDevice={setDevice} change={(patch) => update(current.id, { design: { ...current.design, ...patch } })} imageField={imageField}>
              <p className="text-sm">Section width ({device}): place sections side by side</p>
              <div className="flex flex-wrap gap-1">{[['Full', '100%'], ['1/2', '50%'], ['1/3', '33.33%'], ['2/3', '66.66%'], ['1/4', '25%']].map(([label, width]) => <button key={label} type="button" className={`${btn} inline-flex items-center gap-1`} onClick={() => update(current.id, { design: setSize(current.design, device, { width, marginLeft: 0 }) })}><Columns2 size={14} aria-hidden="true" />{label}</button>)}</div>
              {[['width', 'Width', 'e.g. 100%, 400px'], ['height', 'Height (minimum)', 'e.g. 300px'], ['minWidth', 'Min width', 'e.g. 200px'], ['maxWidth', 'Max width', 'e.g. 1200px'], ['maxHeight', 'Max height', 'e.g. 800px']].map(([k, label]) => <Field key={k} label={label} value={getSize(current.design, device)[k] || ''} onChange={(v) => update(current.id, { design: setSize(current.design, device, { [k]: v }) })} />)}
            </DesignPanel>}
            {sTab === 'advanced' && <>
              {['hero', 'imageText', 'features', 'cards', 'testimonials', 'cta'].includes(current.kind) && <Field label="Collapse section (show heading only)" type="checkbox" value={current.design.collapsed || false} onChange={group('design', 'collapsed')} />}
              <Field label="Hide section" type="checkbox" value={current.hidden} onChange={(v) => update(current.id, { hidden: v })} />
              {Object.keys(WIDTHS).map((d) => <Field key={d} label={`Hide on ${d}`} type="checkbox" value={current.adv.hide[d]} onChange={(v) => group('adv', 'hide')({ ...current.adv.hide, [d]: v })} />)}
              <Field label="Anchor ID" value={current.adv.anchor} onChange={(v) => group('adv', 'anchor')(slugify(v))} />
              <Field label="Custom CSS class" value={current.adv.className} onChange={group('adv', 'className')} />
              {current.adv.attrs.map((a, i) => (
                <div key={i} className="flex gap-2">
                  {['n', 'v'].map((k) => <input key={k} className={input} placeholder={k === 'n' ? 'name' : 'value'} value={a[k]} onChange={(e) => group('adv', 'attrs')(current.adv.attrs.map((x, j) => (j === i ? { ...x, [k]: e.target.value } : x)))} />)}
                </div>
              ))}
              <button type="button" className={btn} onClick={() => group('adv', 'attrs')([...current.adv.attrs, { n: '', v: '' }])}><Plus size={14} className="inline align-[-2px]" aria-hidden="true" /> Add data attribute</button>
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
