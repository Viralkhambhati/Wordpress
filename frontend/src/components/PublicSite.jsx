'use client';

import useSiteAnimations from './useSiteAnimations';
import { Fragment, useEffect, useState } from 'react';
import Slider from './Slider';
import Section from './Sections';
import { EMPTY, SiteHeader, SiteFooter, link } from './Chrome';
import { themeCss } from './theme';

const iconMap = { star: '★', heart: '♥', check: '✔', user: '👤', settings: '⚙', home: '🏠', phone: '📞', email: '✉', facebook: 'f', instagram: '◎', twitter: '𝕏' };

function useDevice() {
  const [device, setDevice] = useState('desktop');
  useEffect(() => {
    const mqSmall = window.matchMedia('(max-width: 768px)');
    const mqMedium = window.matchMedia('(max-width: 1024px)');
    const apply = () => setDevice(mqSmall.matches ? 'mobile' : mqMedium.matches ? 'tablet' : 'desktop');
    apply();
    mqSmall.addEventListener('change', apply);
    mqMedium.addEventListener('change', apply);
    return () => {
      mqSmall.removeEventListener('change', apply);
      mqMedium.removeEventListener('change', apply);
    };
  }, []);
  return device;
}

function NavList({ items, navigation, websiteId }) {
  const all = navigation?.length ? navigation : items;
  const childrenOf = (id) => all.filter((i) => i.parentId === id);
  const render = (list) => list.map((item) => {
    const kids = childrenOf(item.id);
    return (
      <li key={item.id} className="relative">
        <a href={link(item.url, websiteId)} className="whitespace-nowrap px-3 py-2 text-sm text-black hover:text-black">{item.label || item.url}</a>
        {kids.length > 0 && (
          <ul className="absolute left-0 top-full hidden min-w-40 rounded-lg border border-gray-100 bg-white p-1 shadow-lg group-hover:block">
            {render(kids)}
          </ul>
        )}
      </li>
    );
  });
  return <ul className="flex items-center gap-1">{render(all.filter((i) => !i.parentId))}</ul>;
}

const stamp = (el, pageId) => ({ ...el, pageId, ...(el.children && { children: el.children.map((c) => stamp(c, pageId)) }) });

export function renderElement(el, navigation, settings) {
  return <Fragment key={el.id}>{elementBody(el, navigation, settings)}</Fragment>;
}

function elementBody(el, navigation, settings) {
  const { type, props = {}, styles = {}, children = [], tag = 'div' } = el;
  const common = { className: 'cms-el', style: styles };
  switch (type) {
    case 'section': return <Section section={el} websiteId={settings.websiteId} />;
    case 'heading': return <tag {...common}>{props.text || 'Heading'}</tag>;
    case 'text': return <tag {...common}>{props.text || 'Text'}</tag>;
    case 'image': return props.src ? <img src={props.src} alt={props.alt || 'Image'} style={{ width: props.width || 'auto', display: 'block', borderRadius: styles.borderRadius || '4px', ...styles }} /> : <div style={{ width: props.width || '200px', height: '150px', border: '2px dashed #ccc', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999', ...styles }}>No image</div>;
    case 'button': return <a href={link(props.link, settings.websiteId)} style={styles}>{props.text || 'Button'}</a>;
    case 'icon': return <span style={{ fontSize: props.size || '24px', color: styles.color || '#111', ...styles }}>{iconMap[props.name] || props.name}</span>;
    case 'logo': return <img src={props.src || settings.logo || '/placeholder.svg'} alt={props.alt || settings.name || 'Logo'} style={{ maxHeight: props.height || '48px', width: 'auto', ...styles }} />;
    case 'nav': return <NavList items={props.items || []} navigation={navigation} websiteId={settings.websiteId} />;
    case 'video': return props.src ? <video src={props.src} controls style={{ width: props.width || '100%', borderRadius: styles.borderRadius || '4px', display: 'block', ...styles }} /> : <div style={{ width: '100%', height: '150px', border: '2px dashed #ccc', borderRadius: '4px', ...styles }} />;
    case 'container': return <div {...common}>{children.map((c) => renderElement(c, navigation, settings))}</div>;
    case 'columns': {
      const cols = Number(props.cols) || 2;
      return <div {...common}>{Array.from({ length: cols }).map((_, i) => <div key={i} style={{ flex: 1 }}>{children.filter((c, n) => (c.col ?? n) === i).map((c) => renderElement(c, navigation, settings))}</div>)}</div>;
    }
    case 'divider': return <hr style={styles} />;
    case 'spacer': return <div style={styles} />;
    case 'gallery': {
      const imgs = props.images || [];
      return <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', ...styles }}>{imgs.map((src, i) => <img key={i} src={src} alt={`gallery ${i}`} style={{ width: `calc(100% / ${Number(props.cols) || 3} - 8px)`, borderRadius: '4px' }} />)}</div>;
    }
    case 'slider': return <Slider images={props.images} height={props.height} style={styles} />;
    case 'iconbox': return (
      <div style={{ textAlign: 'center', padding: '20px', ...styles }}>
        <span style={{ fontSize: '32px', display: 'block', marginBottom: '8px' }}>{iconMap[props.icon] || props.icon}</span>
        <h4 style={{ margin: '0 0 8px 0' }}>{props.title || 'Title'}</h4>
        <p style={{ margin: '0', color: '#666' }}>{props.text || 'Description'}</p>
      </div>
    );
    case 'contactform': return (
      <div style={{ maxWidth: '500px', ...styles }}>
        <form style={{ display: 'flex', flexDirection: 'column', gap: '10px' }} onSubmit={(e) => e.preventDefault()}>
          {(props.fields || []).map((f, i) => <div key={i}><label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '4px' }}>{f}</label><input style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }} /></div>)}
          <button type="submit" style={{ padding: '8px 16px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Send</button>
        </form>
      </div>
    );
    case 'socialicons': return (
      <div style={{ display: 'flex', gap: '12px', ...styles }}>
        {(props.links || []).map((l, i) => <a key={i} href={l.url || '#'} style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#333', textDecoration: 'none', fontSize: '18px' }}>{l.name || 'S'}</a>)}
      </div>
    );
    default: return <div {...common}>{children.map((c) => renderElement(c, navigation, settings))}</div>;
  }
}

// One frame for builder, preview and live site, so all three look the same.
export function SiteFrame({ data, device, minHeight = '100vh', wrapHeader = (n) => n, wrapFooter = (n) => n, live, children }) {
  const { page, header, footer, navigation } = data;
  const settings = { ...data.settings, websiteId: data.base || data.website.id };
  const g = settings.globalStyles || {};
  const chrome = (g.chrome || g.menus) && { ...EMPTY, ...g.chrome, menus: g.menus };

  const pick = (layout) => (layout ? (layout.responsive?.[device] || layout.elements || []) : []);
  const headerEls = pick(header);
  const footerEls = pick(footer);

  const top = (
    <>
        {chrome ? (
          !page.hideHeader && <SiteHeader chrome={chrome} name={settings.name} navigation={navigation} websiteId={settings.websiteId} />
        ) : header ? (
          <header style={{ background: header.elements?.[0]?.styles?.background || '#fff', borderBottom: '1px solid #000', padding: '16px 24px' }}>
            <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
              {headerEls.map((el) => renderElement(el, navigation, settings))}
            </div>
          </header>
        ) : (
          <header style={{ background: '#fff', borderBottom: '1px solid #000', padding: '16px 24px' }}>
            <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
              {settings.logo ? <img src={settings.logo} alt={settings.name} style={{ maxHeight: '44px', width: 'auto' }} /> : <strong style={{ fontSize: '20px' }}>{settings.name}</strong>}
              <NavList items={navigation} navigation={navigation} websiteId={settings.websiteId} />
            </div>
          </header>
        )}
    </>
  );
  const bottom = (
    <>

        {chrome ? (
          !page.hideFooter && <SiteFooter chrome={chrome} name={settings.name} websiteId={data.website.id} base={settings.websiteId} />
        ) : footer ? (
          <footer style={{ background: footer.elements?.[0]?.styles?.background || '#fff', borderTop: '1px solid #000', padding: '24px', color: '#000', marginTop: '40px' }}>
            <div style={{ maxWidth: '1100px', margin: '0 auto' }}>{footerEls.map((el) => renderElement(el, navigation, settings))}</div>
          </footer>
        ) : (
          <footer style={{ background: '#fff', borderTop: '1px solid #000', padding: '24px', color: '#000', marginTop: '40px' }}>
            <div style={{ maxWidth: '1100px', margin: '0 auto' }}>© {new Date().getFullYear()} {settings.name}</div>
          </footer>
        )}
    </>
  );

  return (
    <div className="site" style={{ minHeight, display: 'flex', flexDirection: 'column' }}>
      {live ? <div style={{ position: 'sticky', top: 0, zIndex: 100 }}>{top}</div> : wrapHeader(top)}
      <main style={{ flex: 1, width: '100%', boxSizing: 'border-box', overflowX: live ? 'clip' : undefined, display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', alignContent: 'flex-start' }}>
        {children}
      </main>
      {wrapFooter(bottom)}
    </div>
  );
}

export default function PublicSite({ data }) {
  const device = useDevice();
  useSiteAnimations(data, device);
  const { website, page, navigation } = data || {};
  // browser tab icon: website logo first, then favicon
  const icon = data?.settings?.logo || data?.settings?.globalStyles?.chrome?.logo || data?.settings?.favicon;
  useEffect(() => {
    if (!icon) return;
    const added = !document.querySelector('link[rel~="icon"]');
    if (added) document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'icon' }));
    const links = [...document.querySelectorAll('link[rel~="icon"]')];
    const old = links.map((l) => [l, l.getAttribute('href'), l.getAttribute('type')]);
    links.forEach((l) => { l.removeAttribute('type'); l.setAttribute('href', icon); });
    return () => old.forEach(([l, href, type]) => {
      if (added) return l.remove();
      if (href) l.setAttribute('href', href);
      if (type) l.setAttribute('type', type);
    });
  }, [icon]);
  if (!website || !page) return null;

  const settings = { ...data.settings, websiteId: data.base || website.id };

  return (
    <>
      <title>{page.seoTitle || page.title}</title>
      {page.seoDescription && <meta name="description" content={page.seoDescription} />}
      {settings.logo && <link rel="icon" href={settings.logo} />}
      {page.globalStyles?.canonical && <link rel="canonical" href={page.globalStyles.canonical} />}
      {page.globalStyles?.noindex && <meta name="robots" content="noindex" />}
      <style>{themeCss(settings.globalStyles)}</style>
      <SiteFrame data={data} device={device} live>
        {(page.layout?.elements || []).map((el) => el.type === 'section' ? renderElement(stamp(el, page.id), navigation, settings) : <div key={el.id} style={{ width: '100%', padding: '0 24px', boxSizing: 'border-box' }}>{renderElement(el, navigation, settings)}</div>)}
      </SiteFrame>
    </>
  );
}
