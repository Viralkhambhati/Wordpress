'use client';
import { ChevronDown, Menu as MenuIcon, ArrowRight } from 'lucide-react';

import { useState } from 'react';

export function link(url, websiteId) {
  if (!url) return '#';
  if (/^(https?:|mailto:|tel:|#)/i.test(url)) return url;
  if (url.startsWith('www.')) return `https://${url}`;
  const root = String(websiteId).startsWith('/') ? websiteId : `/preview/${websiteId}`;
  const path = `/${url.replace(/^\/+/, '')}`.replace(/^\/(?=$|[?#])/, '');
  return `${root}${path}`;
}

export const EMPTY = {
  logo: '', alt: '', links: [], colors: { bg: '#ffffff', text: '#111827' },
  primary: { text: 'Register Interest', url: null, type: 'filled', newTab: false },
  secondary: { text: 'Login', url: null, type: 'dark', newTab: false },
  news: { show: true, heading: 'Subscribe to our newsletter', text: 'Get updates in your inbox.', placeholder: "What's your e-mail?" },
  footer: { logo: '', alt: '', address: '', company: '', country: '', copyright: 'All rights reserved.', year: '2026', legal: '', links: [] },
};
export const TYPES = { filled: 'bg-black text-white', dark: 'bg-gray-900 text-white', outline: 'border border-black', text: 'underline' };
const tab = (on) => (on ? { target: '_blank', rel: 'noreferrer' } : {});

function Menu({ items, websiteId, stack }) {
  const groups = [];
  items.forEach((it) => (it.depth && groups.length ? groups[groups.length - 1].kids.push(it) : groups.push({ ...it, kids: [] })));
  const anchor = (l) => <a href={link(l.url, websiteId)} {...tab(l.newTab || l.target === '_blank')}>{l.label}</a>;
  return (
    <ul className={stack ? 'space-y-2' : 'flex flex-wrap gap-6'}>
      {groups.map((g, i) => (
        <li key={i} className="group relative">
          {anchor(g)}{!stack && g.kids.length > 0 && <ChevronDown size={14} className="inline" />}
          {g.kids.length > 0 && (
            <ul className={stack ? 'pl-4' : 'absolute left-0 top-full z-20 hidden min-w-48 rounded-lg border bg-white p-3 text-gray-900 shadow-lg group-hover:block group-focus-within:block'}>
              {g.kids.map((k, j) => <li key={j} className="py-1" style={{ paddingLeft: (k.depth - 1) * 16 }}>{anchor(k)}</li>)}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}

export function SiteHeader({ chrome, name, navigation = [], websiteId }) {
  const [open, setOpen] = useState(false);
  const links = chrome.menus?.main?.length ? chrome.menus.main : chrome.links.length ? chrome.links : navigation;
  const mobile = chrome.menus?.mobile?.length ? chrome.menus.mobile : links;
  const hex = (v, d) => (/^#[0-9a-f]{3,8}$/i.test(v) ? v : d);
  const bg = hex(chrome.colors?.bg, '#ffffff');
  const color = hex(chrome.colors?.text, '#111827');
  return (
    <header className="@container relative z-30 flex flex-wrap items-center justify-between gap-4 border-b border-black px-6 py-4 cms-header" style={{ background: bg, color }}>
      <style>{`.site .cms-header a:not(.cms-btn){color:${color}}.site .cms-header ul ul a:not(.cms-btn){color:#111827}`}</style>
      <a href={link('/', websiteId)}>{chrome.logo ? <img src={chrome.logo} alt={chrome.alt || name} className="max-h-11" /> : <b className="text-xl">{name}</b>}</a>
      <nav className="hidden text-sm @min-[768px]:block"><Menu items={links} websiteId={websiteId} /></nav>
      <button type="button" className="@min-[768px]:hidden" aria-label="Menu" onClick={() => setOpen(!open)}><MenuIcon size={22} /></button>
      {open && <nav className="order-last w-full @min-[768px]:hidden"><Menu items={mobile} websiteId={websiteId} stack /></nav>}
      <div className="flex gap-2">
        {[chrome.primary, chrome.secondary].map((b, i) => b.text && b.url !== null && <a key={i} href={link(b.url, websiteId)} {...tab(b.newTab)} className={b.type === 'filled' ? 'cms-btn text-sm' : `rounded-md px-4 py-2 text-sm font-medium ${TYPES[b.type]}`} style={b.type === 'filled' ? undefined : { color: b.type === 'dark' ? '#fff' : 'inherit' }}>{b.text} <ArrowRight size={14} className="inline align-[-2px]" aria-hidden="true" /></a>)}
      </div>
    </header>
  );
}

export function SiteFooter({ chrome, name, websiteId, base = websiteId }) {
  const { news: n, footer: f } = chrome;
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  async function subscribe(e) {
    e.preventDefault();
    try {
      const envBase = (process.env.NEXT_PUBLIC_BACKEND_URL || '').replace(/\/+$/, '');
      const isLocalhost = typeof window !== 'undefined' && window.location.hostname === 'localhost';
      const base = envBase ? envBase : (isLocalhost ? 'http://localhost:5000' : '');
      const res = await fetch(`${base}/api/public/subscribe/${websiteId}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
      if (!res.ok) throw new Error();
      setMessage('Thank you for subscribing.');
      setEmail('');
    } catch { setMessage('Could not subscribe. Try again.'); }
  }
  return (
    <footer className="bg-gray-900 px-6 py-10 text-sm text-gray-300">
      {n.show && (
        <div className="mx-auto mb-8 max-w-xl border-b border-white/10 pb-8 text-center">
          <h3 className="mb-2 text-2xl text-white">{n.heading}</h3>
          <p className="mb-4">{n.text}</p>
          <form onSubmit={subscribe} className="flex gap-2">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={n.placeholder} className="min-w-0 flex-1 rounded-md bg-white px-3 py-2 text-gray-900" />
            <button type="submit" className="rounded-md bg-black px-4 text-white">Subscribe</button>
          </form>
          <p className="mt-2">{message}</p>
        </div>
      )}
      <div className="mx-auto flex max-w-5xl flex-wrap justify-between gap-6">
        {f.logo ? <img src={f.logo} alt={f.alt || name} className="max-h-11" /> : <b className="text-lg text-white">{name}</b>}
        <div className="max-w-sm whitespace-pre-line">
          <p>{f.address}</p>
          {f.company && <p>Company number: {f.company}</p>}
          {f.country && <p>Registered in {f.country}</p>}
        </div>
      </div>
      {f.links?.some((l) => l.label) && (
        <nav className="mx-auto mt-6 flex max-w-5xl flex-wrap gap-5">
          {f.links.filter((l) => l.label).map((l, i) => <a key={i} href={link(l.url, base)} {...tab(l.newTab)} style={{ color: 'inherit' }}>{l.label}</a>)}
        </nav>
      )}
      {chrome.menus?.footer?.length > 0 && <nav className="mx-auto mt-6 max-w-5xl"><Menu items={chrome.menus.footer} websiteId={base} stack /></nav>}
      <div className="mx-auto mt-6 max-w-5xl border-t border-white/10 pt-4">
        <p>© {f.year} {name}. {f.copyright}</p>
        <p className="whitespace-pre-line text-gray-400">{f.legal}</p>
      </div>
    </footer>
  );
}
