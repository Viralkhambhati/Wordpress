'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import DashboardShell from '@/components/DashboardShell';


const emptyItem = () => ({ label: '', pageId: '', url: '', parentId: '', target: '_self' });

const card = 'rounded-2xl border border-indigo-100 bg-white shadow-lg shadow-indigo-200/40';
const base = 'rounded-lg border border-gray-200 bg-slate-50 px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#5048E5] focus:ring-4 focus:ring-indigo-100';
const field = `w-full min-w-0 ${base}`;
const primary = 'rounded-lg bg-[#5048E5] px-4 py-2 text-sm font-medium text-white shadow-md shadow-indigo-300/50 hover:bg-[#4038C9] disabled:opacity-50';
const small = 'rounded-lg border border-indigo-100 bg-white px-3 py-2 text-xs font-medium text-[#5048E5] hover:bg-indigo-50 disabled:opacity-40';
const danger = 'rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50';

export default function NavigationPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-gray-500">Loading...</div>}>
      <Navigation />
    </Suspense>
  );
}

function Navigation() {
  const { user } = useAuth();
  const params = useParams();
  const websiteId = params.websiteId;
  const [menus, setMenus] = useState([]);
  const [pages, setPages] = useState([]);
  const [menuId, setMenuId] = useState(null);
  const [items, setItems] = useState([]);
  const [dirty, setDirty] = useState(false);
  const [info, setInfo] = useState({ name: '', location: 'header' });
  const [newMenu, setNewMenu] = useState(null);
  const [newItem, setNewItem] = useState(emptyItem());
  const [dragging, setDragging] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = async () => {
    const [ms, ps] = await Promise.all([api.navigation.list(websiteId), api.pages.list(websiteId)]);
    setMenus(ms);
    setPages(ps);
    setMenuId((prev) => prev || ms[0]?.id || null);
  };

  useEffect(() => {
    if (!user) return;
    load().catch((e) => setError(e.message));
  }, [user, websiteId]);

  const selected = menus.find((m) => m.id === menuId) || menus[0];

  useEffect(() => {
    if (selected) {
      setItems(selected.items.map((m) => ({ ...m })));
      setInfo({ name: selected.name, location: selected.location || 'header' });
      setDirty(false);
    }
  }, [selected?.id, selected?.name, selected?.location, menus.length]);

  const selectMenu = (id) => {
    setMenuId(id);
    setError('');
    setNotice('');
  };

  const createMenu = async (e) => {
    e.preventDefault();
    if (!newMenu?.name?.trim()) return;
    setError('');
    try {
      const menu = await api.navigation.create(websiteId, { name: newMenu.name, location: newMenu.location || 'header', items: [] });
      setMenus((prev) => [...prev, menu]);
      setMenuId(menu.id);
      setNewMenu(null);
      setNotice('Menu created. Add your first items below.');
    } catch (e) { setError(e.message); }
  };

  const markDirty = () => setDirty(true);

  const reorder = (from, to) => {
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
    markDirty();
  };

  const updateItem = (index, patch) => {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, ...patch } : it)));
    markDirty();
  };

  const addItem = () => {
    if (!newItem.label.trim() && !newItem.url && !newItem.pageId) return;
    setItems((prev) => [...prev, { ...newItem, id: null, pageId: newItem.pageId || null, url: newItem.pageId ? '' : newItem.url, parentId: newItem.parentId || null, order: prev.length }]);
    setNewItem(emptyItem());
    markDirty();
  };

  const removeItem = (index) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
    markDirty();
  };

  const saveItems = async () => {
    if (!selected) return;
    setError('');
    try {
      const payload = items.map((it, i) => ({
        label: it.label || '',
        pageId: it.pageId || null,
        url: it.pageId ? '' : it.url || '',
        parentId: it.parentId || null,
        target: it.target || '_self',
        order: i,
      }));
      const updated = await api.navigation.replaceItems(websiteId, selected.id, payload);
      setMenus((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      setItems(updated.items.map((m) => ({ ...m })));
      setDirty(false);
      setNotice('Menu saved. Internal page links follow the current page slug.');
    } catch (e) { setError(e.message); }
  };

  const saveInfo = async () => {
    if (!selected) return;
    setError('');
    try {
      const updated = await api.navigation.update(websiteId, selected.id, { name: info.name, location: info.location });
      setMenus((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      setNotice('Menu details saved.');
    } catch (e) { setError(e.message); }
  };

  const setDefault = async () => {
    if (!selected) return;
    setError('');
    try {
      const updated = await api.navigation.setDefault(websiteId, selected.id);
      setMenus((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      setNotice('This menu is now the default navigation menu.');
    } catch (e) { setError(e.message); }
  };

  const removeMenu = async () => {
    if (!selected || !window.confirm(`Delete the menu "${selected.name}" and all its items?`)) return;
    setError('');
    try {
      await api.navigation.remove(websiteId, selected.id);
      setMenuId(null);
      setNotice('Menu deleted.');
      await load();
    } catch (e) { setError(e.message); }
  };

  const pageOptions = useMemo(() => pages, [pages]);
  const selectedPage = pages.find((p) => String(p.id) === String(newItem.pageId));

  return (
    <DashboardShell websiteId={websiteId}>
      <div className="rounded-3xl bg-gradient-to-br from-[#C7D2FE] via-[#E9D5FF] to-[#BAE6FD] p-3 sm:p-6">
        <div className={`${card} mb-6 flex flex-wrap items-center justify-between gap-3 p-5`}>
          <div>
            <h1 className="text-2xl font-bold text-gray-950">Navigation</h1>
            <p className="text-sm text-gray-500">Build menus linked to your pages, with ordering, parent-child dropdowns and external links.</p>
          </div>
          <button type="button" onClick={() => setNewMenu({ name: '', location: 'header' })} className={primary}>＋ New menu</button>
        </div>

        {error && <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        {notice && <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</div>}

        {newMenu && (
          <div className={`${card} mb-6 p-4`}>
            <form onSubmit={createMenu} className="flex flex-wrap items-end gap-3">
              <label className="min-w-48 text-sm font-medium text-gray-700">Menu name
                <input className={`${field} mt-1`} value={newMenu.name} onChange={(e) => setNewMenu({ ...newMenu, name: e.target.value })} placeholder="Main menu" required />
              </label>
              <label className="text-sm font-medium text-gray-700">Location
                <select value={newMenu.location || 'header'} onChange={(e) => setNewMenu({ ...newMenu, location: e.target.value })} className={`${field} mt-1`}>
                  <option value="header">Header</option>
                  <option value="footer">Footer</option>
                </select>
              </label>
              <button type="submit" className={primary}>Create menu</button>
              <button type="button" onClick={() => setNewMenu(null)} className={small}>Cancel</button>
            </form>
          </div>
        )}

        {menus.length === 0 ? (
          <div className={`${card} p-10 text-center`}>
            <p className="text-gray-600">No navigation menus yet. Create a menu to start building your site navigation.</p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
            <div className="space-y-3">
              {menus.map((m) => (
                <button key={m.id} type="button" onClick={() => selectMenu(m.id)} className={`w-full rounded-2xl border p-4 text-left shadow-md shadow-indigo-200/30 ${selected?.id === m.id ? 'border-[#5048E5] bg-[#5048E5] text-white' : 'border-indigo-100 bg-white text-gray-900 hover:bg-indigo-50'}`}>
                  <p className="text-sm font-semibold">☰ {m.name}</p>
                  <p className={`text-xs ${selected?.id === m.id ? 'text-indigo-100' : 'text-gray-500'}`}>{m.location || 'header'} · {m.items?.length || 0} items{m.isDefault ? ' · default' : ''}</p>
                </button>
              ))}
            </div>

            <div className="min-w-0">
              {selected && (
                <div className={`${card} p-4`}>
                  <div className="flex flex-wrap items-end justify-between gap-3 border-b border-indigo-100 pb-4">
                    <div className="grid gap-2 sm:grid-cols-[1fr_140px]">
                      <label className="text-xs font-medium text-gray-600">Menu name
                        <input className={`${field} mt-1`} value={info.name} onChange={(e) => setInfo({ ...info, name: e.target.value })} />
                      </label>
                      <label className="text-xs font-medium text-gray-600">Location
                        <select value={info.location} onChange={(e) => setInfo({ ...info, location: e.target.value })} className={`${field} mt-1`}>
                          <option value="header">Header</option>
                          <option value="footer">Footer</option>
                        </select>
                      </label>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={saveInfo} className={small}>Save menu</button>
                      <button type="button" onClick={setDefault} className={small}>★ Set default</button>
                      <button type="button" onClick={removeMenu} className={danger}>Delete menu</button>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/50 p-4">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-indigo-900">＋ Add item</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input aria-label="Label" placeholder="Label" value={newItem.label} onChange={(e) => setNewItem({ ...newItem, label: e.target.value })} className={field} />
                      <select aria-label="Link to" value={newItem.pageId} onChange={(e) => {
                        const pageId = e.target.value;
                        const page = pages.find((p) => String(p.id) === String(pageId));
                        setNewItem({ ...newItem, pageId, label: pageId && !newItem.label ? page?.title || '' : newItem.label, url: pageId ? '' : newItem.url });
                      }} className={field}>
                        <option value="">External URL</option>
                        {pageOptions.map((p) => <option key={p.id} value={p.id}>{p.title} (/{p.slug}) {p.status === 'published' ? '' : '· draft'}</option>)}
                      </select>
                      {!newItem.pageId && <input aria-label="URL" placeholder="URL" value={newItem.url} onChange={(e) => setNewItem({ ...newItem, url: e.target.value })} className={field} />}
                      <select aria-label="Parent item" value={newItem.parentId} onChange={(e) => setNewItem({ ...newItem, parentId: e.target.value })} className={field}>
                        <option value="">No parent (top level)</option>
                        {items.filter((i) => i.id).map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}
                      </select>
                    </div>
                    <button type="button" onClick={addItem} className={`${primary} mt-3`}>Add</button>
                    {selectedPage && <p className="mt-2 text-xs text-gray-500">Selected page: {selectedPage.title} — the URL updates automatically if the page slug changes.</p>}
                  </div>

                  <div className="mt-5">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-gray-900">Items ({items.length})</p>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => { setItems((p) => [...p].reverse()); markDirty(); }} className={small}>⇅ Reverse</button>
                        <button type="button" onClick={saveItems} disabled={!dirty} className={primary}>{dirty ? 'Save menu items' : 'Saved'}</button>
                      </div>
                    </div>
                    {items.length === 0 ? (
                      <p className="py-6 text-center text-sm text-gray-500">No items yet. Add a page or external link above.</p>
                    ) : (
                      <ul className="space-y-2">
                        {items.map((it, index) => (
                          <li
                            key={it.id || `new-${index}`}
                            draggable
                            onDragStart={(e) => { setDragging(index); e.dataTransfer.effectAllowed = 'move'; }}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => { e.preventDefault(); reorder(dragging, index); setDragging(null); }}
                            className={`flex flex-wrap items-center gap-2 rounded-xl border border-indigo-100 bg-white p-3 shadow-sm hover:border-[#5048E5] ${dragging === index ? 'opacity-50' : ''}`}
                          >
                            <span className="cursor-grab text-[#5048E5]" aria-hidden="true">⋮⋮</span>
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-xs text-[#5048E5]">{index + 1}</span>
                            <input aria-label="Label" placeholder="Label" value={it.label || ''} onChange={(e) => updateItem(index, { label: e.target.value })} className={`${base} w-40`} />
                            <select aria-label="Link to" value={it.pageId || ''} onChange={(e) => {
                              const pageId = e.target.value;
                              const page = pages.find((p) => String(p.id) === String(pageId));
                              updateItem(index, { pageId: pageId || null, url: pageId ? '' : it.url || '', label: pageId && !it.label ? page?.title || '' : it.label });
                            }} className={base}>
                              <option value="">External URL</option>
                              {pages.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                            </select>
                            {!it.pageId && <input aria-label="URL" placeholder="URL" value={it.url || ''} onChange={(e) => updateItem(index, { url: e.target.value })} className={`${base} w-40`} />}
                            <select aria-label="Parent item" value={it.parentId || ''} onChange={(e) => updateItem(index, { parentId: e.target.value || null })} className={base}>
                              <option value="">Top level</option>
                              {items.filter((i, iIdx) => iIdx !== index && i.id).map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}
                            </select>
                            <select aria-label="Open in" value={it.target || '_self'} onChange={(e) => updateItem(index, { target: e.target.value })} className={base}>
                              <option value="_self">Same tab</option>
                              <option value="_blank">New tab</option>
                            </select>
                            <button type="button" aria-label="Move up" onClick={() => reorder(index, index - 1)} disabled={index === 0} className={small}>↑</button>
                            <button type="button" aria-label="Move down" onClick={() => reorder(index, index + 1)} disabled={index === items.length - 1} className={small}>↓</button>
                            <button type="button" onClick={() => removeItem(index)} className={danger}>Remove</button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-indigo-100 pt-3 text-xs text-gray-500">
                    <span>Drag rows to reorder. Publish a page for it to appear in the public menu.</span>
                    <Link href={`/header-footer/${websiteId}`} className="font-medium text-[#5048E5] hover:underline">Connect this menu to the Header Builder →</Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}