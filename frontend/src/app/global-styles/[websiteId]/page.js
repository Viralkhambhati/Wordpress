'use client';

import Skeleton from '@/components/Skeleton';
import { Suspense, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import DashboardShell from '@/components/DashboardShell';
import { api } from '@/lib/api';
import { DEFAULTS, FONTS, withDefaults, themeCss, gradientColors } from '@/components/theme';

const input = 'w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm';
const btn = 'rounded-lg border border-black bg-white px-3 py-2 text-sm text-black hover:bg-gray-100';
const GRID = [...[0, 15, 25, 33, 45, 55, 65, 75, 85, 95, 100].map((l) => [0, 0, l]),
  ...[92, 80, 68, 56, 45, 34, 22].flatMap((l) => [0, 20, 40, 55, 120, 165, 190, 215, 240, 265, 300].map((h) => [h, 80, l]))];
function hex([h, s, l]) {
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const v = l / 100 - (s / 100) * Math.min(l / 100, 1 - l / 100) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(v * 255).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}
const PRESETS = { Monochrome: ['#000000', '#ffffff', '#000000'], Light: ['#ffffff', '#000000', '#ffffff'], Dark: ['#000000', '#ffffff', '#111111'], Gray: ['#333333', '#ffffff', '#eeeeee'] };

function ColorField({ label, value, fallback, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-2 text-sm">
      <span>{label}</span>
      <div className="flex gap-2">
        <button type="button" aria-label={`Open ${label} grid`} onClick={() => setOpen(!open)} className="h-9 w-12 shrink-0 rounded border" style={{ background: value }} />
        <input className={input} value={value} onChange={(e) => onChange(e.target.value)} placeholder="HEX, rgb() or hsl()" />
        <input type="color" value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#000000'} onChange={(e) => onChange(e.target.value)} className="h-9 w-10" />
        <button type="button" className={btn} onClick={() => onChange(fallback)}>Reset</button>
      </div>
      {open && <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(11, 1fr)' }}>
        {GRID.map((c) => { const v = hex(c); return <button key={c.join()} type="button" title={v} onClick={() => onChange(v)} className={`h-6 rounded border ${v === value ? 'ring-2 ring-black' : ''}`} style={{ background: v }} />; })}
      </div>}
    </div>
  );
}

export default function GlobalStylesPage() {
  return <Suspense fallback={<Skeleton />}><Editor /></Suspense>;
}

function Editor() {
  const { websiteId } = useParams();
  const [g, setG] = useState(DEFAULTS);
  const [status, setStatus] = useState('');

  useEffect(() => {
    api.websites.get(websiteId).then((w) => setG(withDefaults(w.globalStyles))).catch((e) => setStatus(e.message));
  }, [websiteId]);

  const change = (patch) => { setG((old) => ({ ...old, ...patch })); setStatus('Unsaved changes'); };
  const inside = (group, key) => (v) => change({ [group]: { ...g[group], [key]: v } });

  async function save() {
    const { primary, secondary, text, background, link, heading, body, button, gradient } = g;
    try {
      await api.websites.updateGlobalStyles(websiteId, { primary, secondary, text, background, link, heading, body, button, gradient });
      setStatus('Saved');
    } catch (e) { setStatus(e.message); }
  }
  function exportStyles() {
    const a = document.createElement('a');
    const { chrome, menus, ...styles } = g;
    a.href = URL.createObjectURL(new Blob([JSON.stringify(styles, null, 2)], { type: 'application/json' }));
    a.download = 'global-styles.json';
    a.click();
  }
  async function importStyles(file) {
    try {
      const { chrome, menus, ...styles } = JSON.parse(await file.text());
      change(withDefaults(styles));
    } catch { setStatus('Invalid JSON file'); }
  }

  const fields = (group) => Object.entries(g[group]).map(([k, v]) => (
    ['background', 'color', 'hover', 'active'].includes(k) && group === 'button'
      ? <div key={k} className="sm:col-span-2"><ColorField label={`Button ${k}`} value={v} fallback={DEFAULTS.button[k]} onChange={inside(group, k)} /></div>
      : <label key={k} className="block space-y-1 text-sm capitalize">{k.replace(/([A-Z])/g, ' $1')}
        {k === 'fontFamily' || k === 'fontWeight'
          ? <select className={input} value={v} onChange={(e) => inside(group, k)(e.target.value)}>{(k === 'fontFamily' ? FONTS : ['400', '500', '600', '700', '800', '900']).map((o) => <option key={o}>{o}</option>)}</select>
          : <input className={input} value={v} onChange={(e) => inside(group, k)(e.target.value)} />}
      </label>
  ));
  const card = (title, children, reset) => (
    <div className="rounded-xl border border-black bg-white p-4">
      <div className="mb-3 flex justify-between"><h3 className="font-semibold text-black">{title}</h3>{reset && <button type="button" className="text-sm text-black" onClick={() => change({ [reset]: DEFAULTS[reset] })}>Reset</button>}</div>
      <div className="grid gap-3 sm:grid-cols-2">{children}</div>
    </div>
  );

  return (
    <DashboardShell websiteId={websiteId}>
      <div className="space-y-4 text-gray-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold text-black">Global Styles</h1>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-amber-700">{status}</span>
            <Link className={btn} href={`/settings/${websiteId}`}>Site settings</Link>
            <Link className={btn} href={`/header-footer/${websiteId}`}>Header &amp; Footer</Link>
            <a className={btn} href={`/preview/${websiteId}`} target="_blank" rel="noreferrer">Preview site</a>
            <button type="button" className={btn} onClick={exportStyles}>Export</button>
            <label className={btn}>Import<input type="file" accept=".json" className="hidden" onChange={(e) => e.target.files[0] && importStyles(e.target.files[0])} /></label>
            <button type="button" className={btn} onClick={() => change(DEFAULTS)}>Reset all</button>
            <button type="button" className="rounded-lg bg-gray-900 px-4 py-2 text-sm text-white" onClick={save}>Save</button>
          </div>
        </div>
        <style>{themeCss(g)}</style>
        <div className="site space-y-2 rounded-xl border p-6">
          <h1>Heading 1</h1><h2>Heading 2</h2><h3>Heading 3</h3>
          <p>Body text preview. <a href="#preview" onClick={(e) => e.preventDefault()}>This is a link</a></p>
          <button type="button" className="cms-btn">Button</button> <button type="button" className="cms-btn" disabled>Disabled</button>
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          {card('Colors', <div className="space-y-4 sm:col-span-2">
            <div className="flex gap-2">{Object.entries(PRESETS).map(([name, [primary, text, background]]) => <button key={name} type="button" className={btn} onClick={() => change({ primary, text, background, link: primary, button: { ...g.button, background: primary } })}>{name}</button>)}</div>
            {['primary', 'secondary', 'text', 'background', 'link'].map((k) => <ColorField key={k} label={`${k[0].toUpperCase()}${k.slice(1)} color`} value={g[k]} fallback={DEFAULTS[k]} onChange={(v) => change({ [k]: v })} />)}
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" checked={!!g.gradient.enabled} onChange={(e) => change({ gradient: { ...g.gradient, enabled: e.target.checked } })} /> Gradient background</label>
              <select className={btn} value={g.gradient.type} onChange={(e) => change({ gradient: { ...g.gradient, type: e.target.value } })}><option>linear</option><option>radial</option></select>
              {gradientColors(g.gradient).map((value, i, all) => (
                <span key={i} className="flex items-center gap-1">
                  <input type="color" aria-label={`Gradient colour ${i + 1}`} value={value} onChange={(e) => change({ gradient: { ...g.gradient, colors: all.map((v, j) => (j === i ? e.target.value : v)) } })} />
                  {all.length > 2 && <button type="button" aria-label={`Remove colour ${i + 1}`} onClick={() => change({ gradient: { ...g.gradient, colors: all.filter((_, j) => j !== i) } })}>×</button>}
                </span>
              ))}
              {gradientColors(g.gradient).length < 10 && <button type="button" className={btn} onClick={() => change({ gradient: { ...g.gradient, colors: [...gradientColors(g.gradient), '#6366f1'] } })}>+ Colour</button>}
              {/* <button type="button" className={btn} onClick={() => change({ gradient: { ...g.gradient, enabled: true } })}>Apply</button> */}
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm mt-4 pt-4 border-t border-gray-100">
              <span>Button style</span>
              {['filled', 'dark', 'outline', 'text'].map((t) => (
                <button key={t} type="button" onClick={() => change({ button: { ...g.button, type: t } })}
                  className={`rounded-lg px-3 py-1.5 text-xs border ${t === (g.button.type || 'filled') ? 'bg-black border-black text-white' : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'}`}>{t}</button>
              ))}
            </div>
          </div>)}
          {card('Headings', fields('heading'), 'heading')}
          {card('Body text', fields('body'), 'body')}
          {card('Buttons', fields('button'), 'button')}
        </div>
      </div>
    </DashboardShell>
  );
}
