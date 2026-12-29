'use client';

import { Suspense, useState, useCallback, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';


const ELEMENTS = [
  { id: 'heading', label: 'Heading', defaultTag: 'h2', defaultProps: { text: 'Heading' }, defaultStyles: { fontSize: '24px', fontWeight: '700', color: '#111', textAlign: 'left', marginBottom: '16px' } },
  { id: 'text', label: 'Text', defaultTag: 'p', defaultProps: { text: 'Paragraph text' }, defaultStyles: { fontSize: '16px', color: '#333', lineHeight: '1.6', marginBottom: '16px' } },
  { id: 'image', label: 'Image', defaultProps: { src: '', alt: 'Image', width: '200px' }, defaultStyles: { display: 'block', marginBottom: '16px', borderRadius: '4px' } },
  { id: 'button', label: 'Button', defaultProps: { text: 'Button', link: '#' }, defaultStyles: { background: '#2563eb', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer', display: 'inline-block', textDecoration: 'none', marginBottom: '16px' } },
  { id: 'icon', label: 'Icon', defaultProps: { name: 'star', size: '24px' }, defaultStyles: { fontSize: '24px', color: '#111', marginBottom: '16px' } },
  { id: 'video', label: 'Video', defaultProps: { src: '', width: '100%' }, defaultStyles: { display: 'block', marginBottom: '16px', borderRadius: '4px' } },
  { id: 'container', label: 'Container', defaultProps: {}, defaultStyles: { padding: '20px', background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', minHeight: '100px', marginBottom: '16px' } },
  { id: 'columns', label: 'Columns', defaultProps: { cols: 2 }, defaultStyles: { display: 'flex', gap: '20px', marginBottom: '16px' } },
  { id: 'divider', label: 'Divider', defaultProps: {}, defaultStyles: { border: '0', borderTop: '1px solid #e5e7eb', margin: '24px 0' } },
  { id: 'spacer', label: 'Spacer', defaultProps: { height: '20px' }, defaultStyles: { height: '20px' } },
  { id: 'gallery', label: 'Image Gallery', defaultProps: { images: [], cols: 3 }, defaultStyles: { display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' } },
  { id: 'slider', label: 'Image Slider', defaultProps: { images: [], height: '300px' }, defaultStyles: { width: '100%', height: '300px', border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden', marginBottom: '16px' } },
  { id: 'iconbox', label: 'Icon Box', defaultProps: { icon: 'star', title: 'Title', text: 'Description' }, defaultStyles: { textAlign: 'center', padding: '20px', marginBottom: '16px' } },
  { id: 'contactform', label: 'Contact Form', defaultProps: { fields: ['name', 'email', 'message'] }, defaultStyles: { maxWidth: '500px', marginBottom: '16px' } },
  { id: 'socialicons', label: 'Social Icons', defaultProps: { links: [] }, defaultStyles: { display: 'flex', gap: '12px', marginBottom: '16px' } },
];

const iconMap = { star: '★', heart: '♥', check: '✔', user: '👤', settings: '⚙', home: '🏠', phone: '📞', email: '✉' };

// Inline SVG icons (no extra package needed)
const ICONS = {
  heading: 'M6 4v16M18 4v16M6 12h12',
  text: 'M4 6h16M4 12h16M4 18h10',
  image: 'M4 4h16v16H4zM4 17l5-5 4 4 3-3 4 4M15 8h.01',
  button: 'M3 8h18v8H3zM8 12h8',
  icon: 'M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8z',
  video: 'M3 6h12v12H3zM15 10l6-3v10l-6-3',
  container: 'M4 4h16v16H4z',
  columns: 'M4 4h16v16H4zM12 4v16',
  divider: 'M3 12h18',
  spacer: 'M4 4h16M4 20h16M12 8v8M9 11l3-3 3 3M9 13l3 3 3-3',
  gallery: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  slider: 'M7 5h10v14H7zM3 8l-1 4 1 4M21 8l1 4-1 4',
  iconbox: 'M4 4h16v16H4zM12 8v.01M8 13h8M9 16h6',
  contactform: 'M3 6h18v12H3zM3 7l9 6 9-6',
  socialicons: 'M7 12a2 2 0 11-4 0 2 2 0 014 0zM21 5a2 2 0 11-4 0 2 2 0 014 0zM21 19a2 2 0 11-4 0 2 2 0 014 0zM7 11l10-5M7 13l10 5',
  back: 'M19 12H5M11 6l-6 6 6 6',
  undo: 'M9 7L4 12l5 5M4 12h11a5 5 0 015 5',
  redo: 'M15 7l5 5-5 5M20 12H9a5 5 0 00-5 5',
  desktop: 'M3 4h18v12H3zM8 20h8M12 16v4',
  tablet: 'M6 3h12v18H6zM11 18h2',
  mobile: 'M8 3h8v18H8zM11 18h2',
  save: 'M5 3h11l3 3v15H5zM8 3v5h7M8 21v-7h8v7',
  publish: 'M12 16V4M7 9l5-5 5 5M4 20h16',
  preview: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM15 12a3 3 0 11-6 0 3 3 0 016 0z',
  copy: 'M8 8h12v12H8zM16 8V4H4v12h4',
  up: 'M12 19V5M6 11l6-6 6 6',
  down: 'M12 5v14M6 13l6 6 6-6',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14',
  page: 'M6 3h8l4 4v14H6zM14 3v4h4',
  header: 'M4 4h16v16H4zM4 9h16',
  footer: 'M4 4h16v16H4zM4 15h16',
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
};

function Icon({ name, size = 16 }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      <path d={ICONS[name]} />
    </svg>
  );
}

const iconBtn = 'flex h-8 w-8 items-center justify-center rounded-md text-gray-300 hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent';
const toolBtn = 'flex items-center justify-center gap-2 rounded-md border border-white/10 px-3 py-2 text-xs text-gray-200 hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent';
const darkInput = 'w-full rounded-md border border-white/10 bg-[#141416] px-2 py-1.5 text-sm text-gray-100 outline-none focus:border-violet-500';

function renderElement(el, select) {
  const { type, props = {}, styles = {}, children = [], tag = 'div' } = el;
  const handlers = { onClick: (e) => { e.stopPropagation(); select(el.id); } };
  const content = () => {
    switch (type) {
      case 'heading': return <el.tag {...handlers} className="cms-el">{props.text || 'Heading'}</el.tag>;
      case 'text': return <el.tag {...handlers} className="cms-el">{props.text || 'Text'}</el.tag>;
      case 'image': return props.src ? <img {...handlers} className="cms-el" src={props.src} alt={props.alt || 'Image'} style={{ width: props.width || '200px', display: 'block', borderRadius: styles.borderRadius || '4px' }} /> : <div {...handlers} className="cms-el" style={{ width: props.width || '200px', height: '150px', border: '2px dashed #ccc', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>No image</div>;
      case 'button': return <a {...handlers} className="cms-el" href={props.link || '#'} style={styles}>{props.text || 'Button'}</a>;
      case 'icon': return <span {...handlers} className="cms-el" style={{ fontSize: props.size || '24px', color: styles.color || '#111' }}>{iconMap[props.name] || props.name}</span>;
      case 'video': return props.src ? <video {...handlers} className="cms-el" src={props.src} controls style={{ width: props.width || '100%', borderRadius: styles.borderRadius || '4px', display: 'block' }} /> : <div {...handlers} className="cms-el" style={{ width: props.width || '100%', height: '150px', border: '2px dashed #ccc', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>No video</div>;
      case 'container': return <div {...handlers} className="cms-el" style={styles}>{children.map((child) => renderElement(child, select))}</div>;
      case 'columns': {
        const cols = Number(props.cols) || 2;
        return <div {...handlers} className="cms-el" style={{ display: 'flex', gap: styles.gap || '20px', ...styles }}>{Array.from({ length: cols }).map((_, i) => (
          <div key={i} style={{ flex: 1, padding: '10px', background: '#f9fafb', borderRadius: '6px', minHeight: '80px', border: '1px dashed #e5e7eb' }}>{children[i] || <div style={{ opacity: 0.4, fontSize: '12px', color: '#999', textAlign: 'center', marginTop: '30px' }}>Drop content here</div>}</div>
        ))}</div>;
      }
      case 'divider': return <hr {...handlers} className="cms-el" style={styles} />;
      case 'spacer': return <div {...handlers} className="cms-el" style={styles} />;
      case 'gallery': {
        const imgs = props.images || [];
        return <div {...handlers} className="cms-el" style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', ...styles }}>{imgs.map((src, i) => <img key={i} src={src} alt={`gallery ${i}`} style={{ width: `calc(100% / ${Number(props.cols) || 3} - 8px)`, borderRadius: '4px' }} />)}</div>;
      }
      case 'slider': return <div {...handlers} className="cms-el" style={{ position: 'relative', width: '100%', height: props.height || '300px', border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden', background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666', ...styles }}>Slider</div>;
      case 'iconbox': return <div {...handlers} className="cms-el" style={{ textAlign: 'center', padding: '20px', ...styles }}><span style={{ fontSize: '32px', display: 'block', marginBottom: '8px' }}>{iconMap[props.icon] || props.icon}</span><h4 style={{ margin: '0 0 8px 0' }}>{props.title || 'Title'}</h4><p style={{ margin: '0', color: '#666' }}>{props.text || 'Description'}</p></div>;
      case 'contactform': return <div {...handlers} className="cms-el" style={{ maxWidth: '500px', ...styles }}><form style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>{(props.fields || []).map((f, i) => <div key={i}><label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '4px' }}>{f}</label><input style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }} /></div>)}<button type="submit" style={{ padding: '8px 16px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Send</button></form></div>;
      case 'socialicons': return <div {...handlers} className="cms-el" style={{ display: 'flex', gap: '12px', ...styles }}>{(props.links || []).map((l, i) => <a key={i} href={l.url || '#'} style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#333', textDecoration: 'none', fontSize: '18px' }}>{l.name || 'S'}</a>)}</div>;
      default: return <div {...handlers} className="cms-el">{children.map((child) => renderElement(child, select))}</div>;
    }
  };
  return content();
}

export default function BuilderPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-gray-500">Loading...</div>}>
      <Builder />
    </Suspense>
  );
}

function Builder() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const params = useParams();
  const websiteId = params.websiteId;
  const [page, setPage] = useState(null);
  const [pageElements, setPageElements] = useState([]);
  const [headerElements, setHeaderElements] = useState([]);
  const [footerElements, setFooterElements] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [device, setDevice] = useState('desktop');
  const [panel, setPanel] = useState('content');
  const [part, setPart] = useState('page');
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  const partLabel = { page: 'Page', header: 'Header', footer: 'Footer' };

  const currentElements = part === 'page' ? pageElements : part === 'header' ? headerElements : footerElements;
  const setCurrentElements = (v) => { if (part === 'page') setPageElements(v); else if (part === 'header') setHeaderElements(v); else setFooterElements(v); };
  const selected = currentElements.find((e) => e.id == selectedId) || null;

  useEffect(() => {
    if (!user) return;
    const qs = new URLSearchParams(window.location.search);
    const pageId = qs.get('page');
    const insertImage = qs.get('insertImage');
    const apply = (p) => {
      let elements = p.layout?.elements || [];
      if (insertImage) {
        const img = { id: Date.now(), type: 'image', props: { src: insertImage, alt: 'Image', width: '200px' }, styles: { display: 'block', marginBottom: '16px' }, children: [], tag: 'img' };
        elements = [...elements, img];
        setSelectedId(img.id);
      }
      setPage(p);
      setPageElements(elements);
      setHeaderElements(p.header?.elements || []);
      setFooterElements(p.footer?.elements || []);
      pushHistory(elements);
    };
    api.pages.list(websiteId).then((ps) => {
      const found = ps.find((p) => String(p.id) === String(pageId)) || ps[0];
      if (found) apply(found);
      else api.pages.create({ websiteId, title: 'Home', slug: 'home', status: 'draft', isHomepage: true, layout: { elements: [] } }).then(apply);
    }).catch(() => {});
  }, [user, websiteId]);

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

  function pushHistory(next) {
    setHistory((h) => [...h.slice(0, historyIndex + 1), next]);
    setHistoryIndex((i) => i + 1);
  }

  function setElementsWithHistory(next) {
    setCurrentElements(next);
    pushHistory(next);
    setDirty(true);
  }

  function undo() {
    if (historyIndex > 0) { setHistoryIndex((i) => i - 1); setCurrentElements(history[historyIndex - 1]); setSelectedId(null); setDirty(true); }
  }
  function redo() {
    if (historyIndex < history.length - 1) { setHistoryIndex((i) => i + 1); setCurrentElements(history[historyIndex + 1]); setSelectedId(null); setDirty(true); }
  }

  function addElement(type) {
    const def = ELEMENTS.find((e) => e.id === type);
    const el = { id: Date.now(), type, props: { ...def.defaultProps }, styles: { ...def.defaultStyles }, children: [], tag: def.defaultTag || 'div' };
    setElementsWithHistory([...currentElements, el]);
    setSelectedId(el.id);
  }

  function select(id) { setSelectedId(id); }

  function updateSelected(updater) {
    if (!selected) return;
    setElementsWithHistory(currentElements.map((e) => e.id === selectedId ? { ...e, ...updater(e) } : e));
  }

  function deleteSelected() {
    if (!selected) return;
    setElementsWithHistory(currentElements.filter((e) => e.id !== selectedId));
    setSelectedId(null);
  }

  function duplicateSelected() {
    if (!selected) return;
    const copy = { ...selected, id: Date.now() };
    setElementsWithHistory([...currentElements, copy]);
    setSelectedId(copy.id);
  }

  function moveSelected(dir) {
    if (!selected) return;
    const i = currentElements.findIndex((e) => e.id === selectedId);
    if (i === -1) return;
    const ni = i + dir;
    if (ni < 0 || ni >= currentElements.length) return;
    const next = [...currentElements];
    [next[i], next[ni]] = [next[ni], next[i]];
    setElementsWithHistory(next);
  }

  function goBack() {
    if (dirty && !window.confirm('You have unsaved changes. Leave without saving?')) return;
    router.push(`/pages/${websiteId}`);
  }

  const save = async () => {
    if (!page) return;
    setSaving(true);
    await api.pages.update(page.id, {
      layout: { elements: pageElements },
      header: { elements: headerElements },
      footer: { elements: footerElements },
      status: page.status,
    });
    setSaving(false);
    setDirty(false);
  };

  const publish = async () => {
    if (!page) return;
    await api.pages.update(page.id, {
      layout: { elements: pageElements },
      header: { elements: headerElements },
      footer: { elements: footerElements },
      status: 'published',
    });
    setPage((p) => p ? { ...p, status: 'published' } : p);
    setDirty(false);
  };

  const styleFields = [
    { k: 'fontSize', label: 'Font Size', type: 'text' },
    { k: 'fontWeight', label: 'Font Weight', type: 'select', options: ['400', '500', '600', '700', '800', '900'] },
    { k: 'color', label: 'Text Color', type: 'color' },
    { k: 'background', label: 'Background', type: 'color' },
    { k: 'border', label: 'Border', type: 'text' },
    { k: 'borderRadius', label: 'Border Radius', type: 'text' },
    { k: 'boxShadow', label: 'Shadow', type: 'text' },
    { k: 'margin', label: 'Margin', type: 'text' },
    { k: 'padding', label: 'Padding', type: 'text' },
    { k: 'width', label: 'Width', type: 'text' },
    { k: 'height', label: 'Height', type: 'text' },
    { k: 'textAlign', label: 'Text Align', type: 'select', options: ['left', 'center', 'right', 'justify'] },
  ];

  if (loading || !user) return null;

  const actions = [
    { icon: 'up', label: 'Move Up', run: () => moveSelected(-1) },
    { icon: 'down', label: 'Move Down', run: () => moveSelected(1) },
    { icon: 'copy', label: 'Duplicate', run: duplicateSelected },
    { icon: 'trash', label: 'Delete', run: deleteSelected },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-[#1c1c1f] text-gray-200">
      <aside className="flex w-64 shrink-0 flex-col border-r border-white/10">
        <div className="border-b border-white/10 p-3">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold"><Icon name="page" />Pages</h2>
          {['page', 'header', 'footer'].map((p) => (
            <button type="button" key={p} onClick={() => setPart(p)} className={`flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-sm ${part === p ? 'bg-white/15 text-white' : 'text-gray-400 hover:bg-white/5'}`}>
              <Icon name={p} />{partLabel[p]}
            </button>
          ))}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          <h2 className="mb-2 text-sm font-semibold">Add Elements</h2>
          <div className="grid grid-cols-3 gap-2">
            {ELEMENTS.map((el) => (
              <button type="button" key={el.id} onClick={() => addElement(el.id)} className="flex flex-col items-center gap-1 rounded-md border border-white/10 p-2 text-center text-[10px] leading-tight text-gray-300 hover:border-violet-500 hover:bg-violet-500/10">
                <Icon name={el.id} size={18} />{el.label}
              </button>
            ))}
          </div>
          <h3 className="mb-2 mt-5 flex items-center gap-2 text-sm font-semibold"><Icon name="layers" />Layers ({partLabel[part]})</h3>
          <div className="space-y-1">
            {currentElements.map((el) => (
              <button type="button" key={el.id} onClick={() => select(el.id)} className={`flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-left text-sm capitalize ${selectedId === el.id ? 'bg-white/15 text-white' : 'text-gray-400 hover:bg-white/5'}`}>
                <Icon name={el.type} size={14} /><span className="truncate">{el.type}</span>
              </button>
            ))}
            {currentElements.length === 0 && <p className="text-xs text-gray-500">No elements</p>}
          </div>
        </div>
      </aside>

      <section className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <button type="button" onClick={goBack} className={toolBtn}><Icon name="back" />Back</button>
            <h2 className="truncate text-sm font-semibold">{page ? page.title : 'Untitled'}</h2>
          </div>
          <div className="flex gap-1">
            {['desktop', 'tablet', 'mobile'].map((d) => (
              <button type="button" key={d} onClick={() => setDevice(d)} title={d} aria-label={d} className={`${iconBtn} ${device === d ? 'bg-white/15 !text-white' : ''}`}><Icon name={d} /></button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <button type="button" onClick={undo} disabled={historyIndex <= 0} title="Undo" aria-label="Undo" className={iconBtn}><Icon name="undo" /></button>
            <button type="button" onClick={redo} disabled={historyIndex >= history.length - 1} title="Redo" aria-label="Redo" className={iconBtn}><Icon name="redo" /></button>
            <a href={`/preview/${websiteId}${page?.slug ? `/${page.slug}` : ''}`} target="_blank" rel="noopener noreferrer" title="Preview" aria-label="Preview" className={iconBtn}><Icon name="preview" /></a>
            <button type="button" onClick={save} disabled={saving} className={toolBtn}><Icon name="save" />{saving ? 'Saving...' : 'Save'}</button>
            <button type="button" onClick={publish} className={`${toolBtn} !border-violet-600 bg-violet-600 hover:!bg-violet-500`}><Icon name="publish" />Publish</button>
          </div>
        </div>
        <div className="flex-1 overflow-auto bg-[#2a2a2e] p-6">
          <div className={`relative mx-auto rounded-md bg-white p-6 text-gray-900 shadow-2xl ${device === 'tablet' ? 'max-w-[768px] scale-90' : device === 'mobile' ? 'max-w-[390px] scale-90' : 'max-w-5xl'}`} onClick={() => select(null)} style={{ minHeight: '600px' }}>
            <div className="absolute right-3 top-2 z-10 text-xs text-gray-400">{device} preview — {partLabel[part]}</div>
            {currentElements.map((el) => (
              <div key={el.id} className={`relative ${selectedId === el.id ? 'outline outline-2 outline-blue-500' : ''}`}>
                {selectedId === el.id && (
                  <div className="absolute -top-8 right-0 z-20 flex rounded-md bg-blue-600 text-white shadow" onClick={(e) => e.stopPropagation()}>
                    {actions.map((a) => (
                      <button type="button" key={a.label} onClick={a.run} title={a.label} aria-label={a.label} className="p-2 hover:bg-blue-500"><Icon name={a.icon} size={14} /></button>
                    ))}
                  </div>
                )}
                {renderElement(el, select)}
              </div>
            ))}
          </div>
        </div>
        <div className="flex justify-between border-t border-white/10 px-4 py-1.5 text-xs text-gray-500">
          <span>{currentElements.length} elements</span>
          <span>Selected: {selected ? selected.type : 'none'}</span>
        </div>
      </section>

      <aside className="flex w-72 shrink-0 flex-col border-l border-white/10">
        <div className="flex border-b border-white/10">
          {[['content', 'Content'], ['design', 'Design'], ['advanced', 'Advanced']].map(([k, l]) => (
            <button type="button" key={k} onClick={() => setPanel(k)} className={`flex-1 border-b-2 py-3 text-sm ${panel === k ? 'border-violet-500 text-violet-300' : 'border-transparent text-gray-400 hover:text-white'}`}>{l}</button>
          ))}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {/* Called as functions so inputs keep focus while typing */}
          {panel === 'content' && ContentFields()}
          {panel === 'design' && DesignFields()}
          {panel === 'advanced' && AdvancedFields()}
        </div>
        <div className="grid grid-cols-2 gap-2 border-t border-white/10 p-3">
          <button type="button" onClick={duplicateSelected} disabled={!selected} className={`${toolBtn} col-span-2`}><Icon name="copy" />Duplicate</button>
          <button type="button" onClick={() => moveSelected(-1)} disabled={!selected} className={toolBtn}><Icon name="up" />Move Up</button>
          <button type="button" onClick={() => moveSelected(1)} disabled={!selected} className={toolBtn}><Icon name="down" />Move Down</button>
          <button type="button" onClick={deleteSelected} disabled={!selected} className={`${toolBtn} col-span-2 !border-red-500/40 !text-red-400`}><Icon name="trash" />Delete</button>
        </div>
      </aside>
    </div>
  );

  function ContentFields() {
    if (!selected) return <p className="text-sm text-gray-500">Select an element</p>;
    const common = [
      { k: 'text', label: 'Text', type: 'textarea' },
      { k: 'src', label: 'Image URL', type: 'text' },
      { k: 'alt', label: 'Alt Text', type: 'text' },
      { k: 'link', label: 'Link URL', type: 'text' },
      { k: 'name', label: 'Icon Name', type: 'text' },
      { k: 'size', label: 'Icon Size', type: 'text' },
      { k: 'width', label: 'Width', type: 'text' },
      { k: 'height', label: 'Height', type: 'text' },
      { k: 'cols', label: 'Columns', type: 'text' },
      { k: 'title', label: 'Title', type: 'text' },
    ];
    return (
      <div className="space-y-3">
        {common.map((f) => (
          <div key={f.k} className="space-y-1">
            <label className="text-xs font-medium text-gray-400">{f.label}</label>
            {f.type === 'textarea' ? (
              <textarea value={selected.props[f.k] || ''} onChange={(e) => updateSelected((el) => ({ props: { ...el.props, [f.k]: e.target.value } }))} className={darkInput} rows={2} />
            ) : (
              <input value={selected.props[f.k] || ''} onChange={(e) => updateSelected((el) => ({ props: { ...el.props, [f.k]: e.target.value } }))} className={darkInput} />
            )}
          </div>
        ))}
      </div>
    );
  }

  function DesignFields() {
    if (!selected) return <p className="text-sm text-gray-500">Select an element</p>;
    return (
      <div className="space-y-3">
        {styleFields.map((f) => {
          const val = selected.styles[f.k] || '';
          const change = (e) => updateSelected((el) => ({ styles: { ...el.styles, [f.k]: e.target.value } }));
          return (
            <div key={f.k} className="space-y-1">
              <label className="block text-xs font-medium text-gray-400">{f.label}</label>
              {f.type === 'color' ? (
                <input type="color" value={val || '#000000'} onChange={change} className="h-8 w-12 cursor-pointer rounded bg-transparent" />
              ) : f.type === 'select' ? (
                <select value={val} onChange={change} className={darkInput}>
                  {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : (
                <input value={val} onChange={change} className={darkInput} />
              )}
            </div>
          );
        })}
      </div>
    );
  }

  function AdvancedFields() {
    if (!selected) return <p className="text-sm text-gray-500">Select an element</p>;
    return (
      <div className="space-y-1">
        <label className="text-xs font-medium text-gray-400">Element ID</label>
        <input value={selected.id} onChange={(e) => updateSelected((el) => ({ ...el, id: e.target.value || selected.id }))} className={darkInput} />
      </div>
    );
  }
}