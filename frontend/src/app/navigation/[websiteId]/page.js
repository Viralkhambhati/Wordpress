'use client';
import Skeleton from '@/components/Skeleton';
import { GripVertical, ArrowLeft, ArrowRight, Trash2, Plus } from 'lucide-react';

import { Suspense, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import DashboardShell from '@/components/DashboardShell';
import { api } from '@/lib/api';
import { useDialog } from '@/components/Dialog';
import { useToast } from '@/components/Toast';
import { pageOf, toPage } from '@/lib/links';

const MENUS = { main: 'Main Navigation', mobile: 'Mobile Menu', footer: 'Footer Menu' };
const input = 'min-w-0 flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-black';
const small = 'rounded border border-black px-2 py-1 text-sm text-black disabled:opacity-30 hover:bg-gray-100';
// Depth is 0-2, and can be only one more than the item above.
const fix = (list) => list.reduce((out, it) => [...out, { ...it, depth: Math.max(0, Math.min(it.depth, 2, out.length ? out[out.length - 1].depth + 1 : 0)) }], []);
const blockEnd = (list, i) => { let j = i + 1; while (j < list.length && list[j].depth > list[i].depth) j++; return j; };

export default function NavigationPage() {
  return <Suspense fallback={<Skeleton />}><Editor /></Suspense>;
}

function Editor() {
  const { websiteId } = useParams();
  const dialog = useDialog();
  const toast = useToast();
  const [menus, setMenus] = useState(null);
  const [key, setKey] = useState('main');
  const [pages, setPages] = useState([]);
  const [status, setStatus] = useState('');

  useEffect(() => {
    Promise.all([api.websites.get(websiteId), api.navigation.list(websiteId), api.pages.list(websiteId)]).then(([site, old, list]) => {
      setPages(list);
      const previous = site.globalStyles?.chrome?.links?.length ? site.globalStyles.chrome.links : (old.find((m) => m.isDefault) || old[0])?.items || [];
      const stored = site.globalStyles?.menus || { main: previous.map((l) => ({ id: crypto.randomUUID(), label: l.label, url: l.url, depth: 0 })), mobile: [], footer: [] };
      // old typed links are matched to a page; unmatched ones must be selected again
      setMenus(Object.fromEntries(Object.entries(stored).map(([k, v]) => [k, v.map((it) => ({ ...it, ...toPage(pageOf(list, it)) }))])));
    }).catch((e) => setStatus(e.message));
  }, [websiteId]);

  const items = menus?.[key] || [];
  const change = (next) => { setMenus({ ...menus, [key]: fix(next) }); setStatus('Unsaved changes'); };
  const patch = (i, p) => change(items.map((it, j) => (j === i ? { ...it, ...p } : it)));
  const choose = (i, id) => {
    const it = items[i];
    const next = pages.find((p) => p.id === id);
    const auto = !it.label || it.label === pageOf(pages, it)?.title;
    patch(i, { ...toPage(next), label: auto ? next?.title || '' : it.label });
  };
  // Moves an item together with its children.
  function move(from, to) {
    const end = blockEnd(items, from);
    if (to >= from && to < end) return;
    const block = items.slice(from, end);
    const rest = [...items.slice(0, from), ...items.slice(end)];
    let at = rest.indexOf(items[to]);
    if (to > from) at = blockEnd(rest, at);
    const shift = items[to].depth - block[0].depth;
    rest.splice(at, 0, ...block.map((it) => ({ ...it, depth: it.depth + shift })));
    change(rest);
  }
  function indent(i, step) {
    const end = blockEnd(items, i);
    if (step > 0 && items.slice(i, end).some((it) => it.depth === 2)) { setStatus('Maximum 3 levels'); return; }
    change(items.map((it, j) => (j >= i && j < end ? { ...it, depth: it.depth + step } : it)));
  }
  async function save() {
    const missing = Object.entries(menus).find(([, list]) => list.some((it) => !pageOf(pages, it)));
    if (missing) {
      setKey(missing[0]);
      return dialog.alert(`Select a page for every item in ${MENUS[missing[0]]}, or delete the item.`, 'Page not selected');
    }
    try {
      await api.websites.updateGlobalStyles(websiteId, { menus });
      setStatus('Saved');
      toast('Navigation saved.', 'success');
    } catch (e) { setStatus(e.message); }
  }

  return (
    <DashboardShell websiteId={websiteId}>
      <div className="space-y-4 text-gray-900">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-black">Navigation</h1>
          <div className="flex items-center gap-3 text-sm"><span>{status}</span><button type="button" disabled={!menus} onClick={save} className="rounded-lg bg-black px-4 py-2 text-white hover:bg-gray-700">Save</button></div>
        </div>
        <div className="flex gap-2">
          {Object.entries(MENUS).map(([k, label]) => <button key={k} type="button" onClick={() => setKey(k)} className={`rounded-lg px-4 py-2 text-sm border ${key === k ? 'bg-black text-white border-black' : 'border-black bg-white text-black hover:bg-gray-100'}`}>{label} <code className="opacity-70">{k}</code></button>)}
        </div>
        <div className="space-y-2 rounded-xl border border-black bg-white p-4">
          {items.map((it, i) => (
            <div key={it.id} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const from = e.dataTransfer.getData('nav'); if (from !== '') move(Number(from), i); }} style={{ marginLeft: it.depth * 36 }} className="flex flex-wrap items-center gap-2 rounded-lg border border-gray-200 p-2">
              <span draggable onDragStart={(e) => e.dataTransfer.setData('nav', i)} className="cursor-grab px-1"><GripVertical size={16} /></span>
              <input className={input} placeholder="Label" value={it.label} onChange={(e) => patch(i, { label: e.target.value })} />
              <select className={`${input} ${it.pageId ? '' : 'border-red-400'}`} aria-label="Page" value={it.pageId || ''} onChange={(e) => choose(i, e.target.value)}>
                <option value="">Select a page</option>
                {pages.map((p) => <option key={p.id} value={p.id}>{p.title} (/{p.slug}){p.status === 'published' ? '' : ' - draft'}</option>)}
              </select>
              <label className="text-xs"><input type="checkbox" checked={!!it.newTab} onChange={(e) => patch(i, { newTab: e.target.checked })} /> New tab</label>
              <button type="button" className={small} title="Outdent" disabled={!it.depth} onClick={() => indent(i, -1)}><ArrowLeft size={14} /></button>
              <button type="button" className={small} title="Indent" disabled={!i || it.depth >= 2 || it.depth > items[i - 1].depth} onClick={() => indent(i, 1)}><ArrowRight size={14} /></button>
              <button type="button" className={small} title="Delete" onClick={() => change(items.filter((_, j) => j !== i))}><Trash2 size={14} /></button>
            </div>
          ))}
          {!items.length && <p className="text-sm text-gray-500">No menu items yet.</p>}
          <button type="button" disabled={!menus} className="text-sm text-black hover:underline" onClick={() => change([...items, { id: crypto.randomUUID(), label: '', url: '', depth: 0 }])}><Plus size={14} className="inline align-[-2px]" aria-hidden="true" /> Add menu item</button>
        </div>
      </div>
    </DashboardShell>
  );
}
