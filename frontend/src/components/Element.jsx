'use client';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { useEffect, useRef, useState } from 'react';
import { link } from './Chrome';
import { plain, rich } from './rich';
import { ICONS } from './icons';

function Glyph({ name, size }) {
  const Icon = ICONS[name];
  return Icon ? <Icon size={size} style={{ display: 'inline-block' }} aria-hidden="true" /> : name;
}

const lines = (v) => (v || '').split('\n').filter((l) => l.trim()).map((l) => l.split('|').map((x) => x.trim()));
const card = { border: '1px solid #e5e7eb', borderRadius: 12, padding: 20 };
const grid = (min = 220) => ({ display: 'grid', gap: 16, gridTemplateColumns: `repeat(auto-fit, minmax(min(${min}px, 100%), 1fr))` });
const full = { width: '100%', borderRadius: 8 };
const embedUrl = (u) => {
  const yt = u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vm = u.match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  const dm = u.match(/dailymotion\.com\/video\/([\w]+)/);
  if (dm) return `https://www.dailymotion.com/embed/video/${dm[1]}`;
  return u;
};
const Frame = ({ url, height }) => (/^https?:/i.test(url) ? <iframe src={embedUrl(url)} title="embed" allowFullScreen sandbox="allow-scripts allow-same-origin allow-popups allow-presentation" style={{ width: '100%', height: Number(height) || 360, border: 0 }} /> : <p style={card}>Add a full https:// URL</p>);
const Video = ({ url }) => {
  const [failed, setFailed] = useState(false);
  if (!url) return <p style={card}>Add a video URL</p>;
  if (/youtu|vimeo|dailymotion/.test(url)) return <Frame url={url} />;
  if (failed) return <p style={card}><a href={url} target="_blank" rel="noreferrer">{url}</a></p>;
  return <video src={url} controls onError={() => setFailed(true)} style={full} />;
};

function Count({ to }) {
  const [n, setN] = useState(0);
  const end = parseFloat(to) || 0;
  useEffect(() => {
    let i = 0;
    const t = setInterval(() => { i += 1; setN(Math.round((end * i) / 40)); if (i >= 40) clearInterval(t); }, 30);
    return () => clearInterval(t);
  }, [end]);
  return <b style={{ fontSize: '2.5em' }}>{n}{String(to).replace(/^[\d.]+/, '')}</b>;
}

function Countdown({ date }) {
  const [now, setNow] = useState(null);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const s = now ? Math.max(0, Math.floor((new Date(date) - now) / 1000) || 0) : 0;
  return <p style={{ fontSize: '2em' }}>{Math.floor(s / 86400)}d {Math.floor(s / 3600) % 24}h {Math.floor(s / 60) % 60}m {s % 60}s</p>;
}

function Gallery({ items, masonry }) {
  const [open, setOpen] = useState(null);
  return (
    <>
      <div style={masonry ? { columns: '3 200px' } : grid()}>
        {lines(items).map(([src], i) => <img key={i} src={src} alt="" onClick={() => setOpen(src)} style={{ ...full, marginBottom: masonry ? 12 : 0, cursor: 'zoom-in' }} />)}
      </div>
      {open && <div onClick={() => setOpen(null)} style={{ position: 'fixed', inset: 0, zIndex: 100, background: '#000d', display: 'grid', placeItems: 'center' }}><img src={open} alt="" style={{ maxWidth: '92vw', maxHeight: '92vh' }} /></div>}
    </>
  );
}

function Carousel({ items, perView }) {
  const ref = useRef(null);
  const go = (dir) => ref.current.scrollBy({ left: dir * ref.current.clientWidth, behavior: 'smooth' });
  return (
    <div>
      <div ref={ref} style={{ display: 'flex', overflowX: 'auto', scrollSnapType: 'x mandatory' }}>
        {lines(items).map(([src], i) => <img key={i} src={src} alt="" style={{ flex: `0 0 ${100 / (Number(perView) || 1)}%`, minWidth: 0, scrollSnapAlign: 'start', objectFit: 'cover' }} />)}
      </div>
      <button type="button" className="cms-btn" onClick={() => go(-1)} aria-label="Previous"><ChevronLeft size={18} /></button> <button type="button" className="cms-btn" onClick={() => go(1)} aria-label="Next"><ChevronRight size={18} /></button>
    </div>
  );
}

function Compare({ before, after }) {
  const [x, setX] = useState(50);
  return (
    <div style={{ position: 'relative' }}>
      <img src={after} alt="After" style={full} />
      <img src={before} alt="Before" style={{ ...full, position: 'absolute', inset: 0, height: '100%', objectFit: 'cover', clipPath: `inset(0 ${100 - x}% 0 0)` }} />
      <input type="range" aria-label="Compare" value={x} onChange={(e) => setX(e.target.value)} style={{ width: '100%' }} />
    </div>
  );
}

function TabView({ items }) {
  const [i, setI] = useState(0);
  const rows = lines(items);
  return <div><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{rows.map(([t], n) => <button type="button" key={n} onClick={() => setI(n)} style={{ padding: '8px 14px', borderBottom: n === i ? '3px solid currentColor' : '3px solid transparent' }}>{t}</button>)}</div><p style={{ padding: 16 }}>{rows[i]?.[1]}</p></div>;
}

function Modal({ c }) {
  const ref = useRef(null);
  return <><button type="button" className="cms-btn" onClick={() => ref.current.showModal()}>{c.label}</button><dialog ref={ref} style={{ ...card, margin: 'auto', maxWidth: 480 }}><h3>{rich(c.heading)}</h3><p>{rich(c.text)}</p><button type="button" onClick={() => ref.current.close()}>Close</button></dialog></>;
}

function Flip({ c }) {
  const [on, setOn] = useState(false);
  return <div tabIndex={0} onMouseEnter={() => setOn(true)} onMouseLeave={() => setOn(false)} onFocus={() => setOn(true)} onBlur={() => setOn(false)} style={{ ...card, minHeight: 160, display: 'grid', placeItems: 'center', transition: 'transform .4s', transform: on ? 'rotateY(360deg)' : 'none' }}>{on ? <p>{rich(c.text)}</p> : <h3>{rich(c.heading)}</h3>}</div>;
}

function ApiList({ url, path, field }) {
  const [rows, setRows] = useState([]);
  useEffect(() => {
    if (!/^https?:/i.test(url)) return;
    fetch(url).then((r) => r.json()).then((j) => {
      const v = (path ? path.split('.') : []).reduce((o, k) => o?.[k], j);
      setRows([v ?? []].flat().slice(0, 20));
    }).catch(() => setRows([{ [field]: 'Could not load data' }]));
  }, [url, path, field]);
  return <ul>{rows.map((r, i) => <li key={i}>{String(r?.[field] ?? r)}</li>)}</ul>;
}

export default function Element({ kind, c, id, websiteId }) {
  const rows = lines(c.items);
  const btn = (label, url) => label && <a className="cms-btn" href={link(url, websiteId)}>{label}</a>;
  if (kind.startsWith('f_')) {
    const type = kind.slice(2);
    const p = { name: c.name, required: !!c.required, style: { display: 'block', width: type === 'checkbox' ? 'auto' : '100%', padding: 8, border: '1px solid #ccc', borderRadius: 6 } };
    if (type === 'radio') return <fieldset><legend>{c.label}</legend>{rows.map(([o]) => <label key={o} style={{ marginRight: 12 }}><input type="radio" name={c.name} value={o} required={p.required} /> {o}</label>)}</fieldset>;
    return <label style={{ display: 'block' }}>{c.label}{type === 'textarea' ? <textarea {...p} rows={4} /> : type === 'select' ? <select {...p}>{rows.map(([o]) => <option key={o}>{o}</option>)}</select> : <input {...p} type={type} />}</label>;
  }
  switch (kind) {
    case 'heading': { const H = /^h[1-6]$/.test(c.level) ? c.level : 'h2'; return <H style={{ whiteSpace: 'pre-line', fontSize: `${(8 - H[1]) * 0.4}em`, fontWeight: 700 }}>{rich(c.text)}</H>; }
    case 'paragraph': return <p style={{ whiteSpace: 'pre-line' }}>{rich(c.text)}</p>;
    case 'picture': {
      if (!c.image) return null;
      const img = <img src={c.image} alt={c.alt} style={{ ...full, width: `${Number(c.widthPercent) || 100}%` }} />;
      return c.link ? <a href={link(c.link, websiteId)} style={{ display: 'contents' }}>{img}</a> : img;
    }
    case 'button': return c.style === 'outline' ? <a className="cms-btn" href={link(c.link, websiteId)} style={{ background: 'transparent', color: 'inherit', border: '2px solid currentColor' }}>{c.label}</a> : btn(c.label, c.link);
    case 'submit': return <button type="submit" className="cms-btn">{c.label}</button>;
    case 'divider': return <hr style={{ width: '100%', border: 0, borderTop: `${Number(c.thickness) || 1}px solid ${c.color || '#d1d5db'}` }} />;
    case 'icon': return <span style={{ fontSize: Number(c.iconSize) || 48 }}><Glyph name={c.icon} size={Number(c.iconSize) || 48} /></span>;
    case 'spacer': return <div style={{ height: Number(c.height) || 0 }} />;
    case 'video': return <Video url={c.url} />;
    case 'videos': return <div style={grid(280)}>{rows.map(([u], i) => <Video key={i} url={u} />)}</div>;
    case 'embed': return <Frame url={c.url} height={c.height} />;
    case 'map': return <Frame url={`https://maps.google.com/maps?q=${encodeURIComponent(c.place)}&output=embed`} height={c.height} />;
    case 'audio': return <audio src={c.url} controls style={{ width: '100%' }} />;
    case 'pdf': return /^https?:.*\.pdf/i.test(c.url) ? <iframe src={c.url} title="PDF" style={{ width: '100%', height: Number(c.height) || 600, border: 0 }} /> : <p style={card}>Add a .pdf URL</p>;
    case 'feature': return <div style={card}>{c.image ? <img src={c.image} alt={plain(c.heading)} style={full} /> : <span style={{ fontSize: '2em' }}><Glyph name={c.icon} size="1em" /></span>}<h3><b>{rich(c.heading)}</b></h3><p>{rich(c.text)}</p>{btn(c.button, c.link)}</div>;
    case 'team': return <div style={grid()}>{rows.map(([n, role, img], i) => <div key={i} style={{ ...card, textAlign: 'center' }}>{img && <img src={img} alt={n} style={full} />}<b>{n}</b><p>{role}</p></div>)}</div>;
    case 'stats': return <div style={{ ...grid(160), textAlign: 'center' }}>{rows.map(([n, label], i) => <div key={i}><Count to={n} /><p>{label}</p></div>)}</div>;
    case 'reviews': return <div style={grid()}>{rows.map(([q, n, img], i) => <figure key={i} style={card}>{img && <img src={img} alt={n} width={48} height={48} style={{ borderRadius: '50%' }} />}<blockquote>“{q}”</blockquote><figcaption><b>{n}</b></figcaption></figure>)}</div>;
    case 'pricing': return <div style={grid()}>{rows.map(([n, price, f = ''], i) => <div key={i} style={{ ...card, textAlign: 'center' }}><b>{n}</b><p style={{ fontSize: '2em' }}>{price}</p>{f.split(',').map((x, j) => <p key={j}>{x}</p>)}</div>)}</div>;
    case 'logos': return <div style={{ ...grid(140), alignItems: 'center' }}>{rows.map(([src], i) => <img key={i} src={src} alt="Logo" style={full} />)}</div>;
    case 'gallery': return <Gallery items={c.items} />;
    case 'masonry': return <Gallery items={c.items} masonry />;
    case 'carousel': return <Carousel items={c.items} perView={c.perView} />;
    case 'compare': return <Compare before={c.before} after={c.after} />;
    case 'accordion': return <div>{rows.map(([q, a], i) => <details key={i} style={{ ...card, marginBottom: 8 }}><summary>{q}</summary><p>{a}</p></details>)}</div>;
    case 'tabs': return <TabView items={c.items} />;
    case 'modal': return <Modal c={c} />;
    case 'tooltip': return <abbr title={plain(c.text)} tabIndex={0}>{c.label}</abbr>;
    case 'countdown': return <Countdown date={c.date} />;
    case 'progress': return <div>{rows.map(([n, v], i) => <label key={i} style={{ display: 'block' }}>{n} ({v}%)<progress value={Number(v) || 0} max={100} style={{ width: '100%' }} /></label>)}</div>;
    case 'flip': return <Flip c={c} />;
    case 'timeline': return <ol style={{ borderLeft: '3px solid #ddd', paddingLeft: 24, listStyle: 'decimal' }}>{rows.map(([t, x], i) => <li key={i} style={{ marginBottom: 16 }}><b>{t}</b><p>{x}</p></li>)}</ol>;
    case 'list': return <div><h2 style={{ fontSize: '2em' }}>{rich(c.heading)}</h2><div style={grid()}>{rows.map(([t, x], i) => <div key={i} style={card}><b>{t}</b><p>{x}</p></div>)}</div></div>;
    case 'posts': return <div style={grid(260)}>{rows.map(([t, x, img, url], i) => <article key={i} style={card}>{img && <img src={img} alt={t} style={full} />}<h3><b>{t}</b></h3><p>{x}</p>{url && <a href={link(url, websiteId)}>Read more</a>}</article>)}</div>;
    case 'contact': return <address>{c.address}<br />{c.phone && <a href={`tel:${c.phone}`}>{c.phone}</a>}<br />{c.email && <a href={`mailto:${c.email}`}>{c.email}</a>}</address>;
    case 'html': return <iframe title="Custom code" sandbox="allow-scripts" srcDoc={c.code} style={{ width: '100%', height: Number(c.height) || 200, border: 0 }} />;
    case 'css': return <style>{`@scope (.site, main, body) { ${c.code} }`}</style>;
    case 'svg': return <img alt="" src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(c.code)}`} />;
    case 'code': return <pre style={{ ...card, overflowX: 'auto' }}><code>{c.code}</code></pre>;
    case 'api': return <ApiList key={id} url={c.url} path={c.path} field={c.field} />;
    case 'qr': {
      const qrUrl = c.url ? `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(c.url)}&size=${Number(c.size) || 200}x${Number(c.size) || 200}` : null;
      return (
        <div style={{ ...card, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          {qrUrl ? <img src={qrUrl} alt="QR Code" style={{ width: Number(c.size) || 200, height: Number(c.size) || 200 }} /> : <p style={card}>Enter a URL to generate QR code</p>}
          <p style={{ margin: 0, fontSize: '0.85em', color: '#666' }}>{c.url || 'URL'}</p>
        </div>
      );
    }
    default: return null;
  }
}
