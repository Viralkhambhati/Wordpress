    'use client';

    import { useEffect, useState } from 'react';
    import { link } from './Chrome';
    import Element from './Element';
import { rich, richMark } from './rich';
    import { ELEMENTS, LAYOUTS } from './elements';
import { ICONS } from './icons';
import { fontImport, fontStack } from '@/lib/fonts';

    const item = 'Title one | Description | \nTitle two | Description | \nTitle three | Description | ';
    export const KINDS = {
    ...ELEMENTS,
    hero: { group: 'Basic', label: 'Hero', hint: 'Heading, text, button and image', content: { heading: 'Your main headline', text: 'Supporting text', button: 'Get started', link: '#', image: '', alt: '' } },
    imageText: { group: 'Basic', label: 'Image + Text', hint: 'Image beside heading and text', content: { heading: 'Tell your story', text: 'Describe it here', button: 'Read more', link: '#', image: '', alt: '' } },
    features: { group: 'Content', label: 'Features', hint: 'Grid: title | text | icon', content: { heading: 'Features', items: item } },
    cards: { group: 'Content', label: 'Cards', hint: 'Cards: title | text | image URL', content: { heading: 'Services', items: item } },
    testimonials: { group: 'Content', label: 'Testimonials', hint: 'Name, role | quote | photo URL', content: { heading: 'What customers say', items: 'Name, Role | Great service | ' } },
    cta: { group: 'Content', label: 'Call to Action', hint: 'Short prompt with a button', content: { heading: 'Ready to start?', text: 'Join us today', button: 'Contact us', link: '#' } },
    };
    export const SIZES = { XS: 12, Small: 14, Normal: 16, Large: 18, XL: 20, '2XL': 24 };
export const DEVICES = ['desktop', 'tablet', 'mobile'];


export const boxStyle = (d, screen) => {
    const { width: own, marginLeft } = getSize(d, screen);
    const width = own || (screen === 'tablet' ? getSize(d, 'desktop').width : '');
    const w = /^\d+(\.\d+)?$/.test(width) ? `${width}px` : width;
    return { width: w || '100%', maxWidth: '100%', marginLeft: marginLeft ? `min(${marginLeft}px, max(0px, 100% - ${w || '100%'}))` : undefined };
};

export const WRAPS = ['box', 'container', 'inner', 'stack', 'form', 'overlay'];

export const getSize = (d = {}, screen) => {
    const per = d.dims?.[screen] || {};
    return {
        marginLeft: per.marginLeft ?? 0,
        width: per.width ?? d.width ?? '',
        height: per.height ?? d.height ?? '',
        minWidth: per.minWidth ?? d.minWidth ?? '',
        maxWidth: per.maxWidth ?? d.maxWidth ?? '',
        minHeight: per.minHeight ?? d.minHeight ?? '',
        maxHeight: per.maxHeight ?? d.maxHeight ?? '',
    };
};

export const setSize = (d, screen, patch) => {
    const dims = (d.dims && typeof d.dims === 'object' && !Array.isArray(d.dims)) ? d.dims : {};
    return {
        ...d,
        dims: { ...dims, [screen]: { ...(dims[screen] || {}), ...patch } },
    };
};

const contentStyle = {
    display: 'flex', flexDirection: 'column', alignItems: 'stretch', width: '100%',
    minWidth: 0, minHeight: 0, overflowWrap: 'break-word', wordBreak: 'normal',
};

    export function createSection(kind) {
    const basic = !!ELEMENTS[kind];
    return {
        ...(LAYOUTS.includes(kind) && { children: [] }),
        id: crypto.randomUUID(), type: 'section', kind, hidden: false, locked: false,
        content: { ...(!basic && { highlight: '', bold: true, italic: false }), ...KINDS[kind].content },
        design: { bg: 'none', bgColor: '#f8f5ff', bgImage: '', color: '', font: 'inherit', size: 'Normal', pad: basic ? { desktop: 8, tablet: 8, mobile: 8 } : { desktop: 64, tablet: 48, mobile: 32 }, display: 'block', flexDirection: 'row', justifyContent: 'start', alignItems: 'start', gap: 16, textAlign: 'left', width: '', height: '', minWidth: '', minHeight: '', maxWidth: '', maxHeight: '', overflow: 'auto', dims: {}, collapsed: false },
        adv: { hide: {}, anchor: '', className: '', attrs: [] },
    };
    }

    function useScreen(forced) {
    const [screen, setScreen] = useState('desktop');
    useEffect(() => {
        const apply = () => setScreen(window.innerWidth <= 768 ? 'mobile' : window.innerWidth <= 1024 ? 'tablet' : 'desktop');
        apply();
        window.addEventListener('resize', apply);
        return () => window.removeEventListener('resize', apply);
    }, []);
    return forced || screen;
    }

    function Glyph({ name, size }) {
    const Icon = ICONS[name];
    return Icon ? <Icon size={size} style={{ display: 'inline-block' }} aria-hidden="true" /> : name;
    }

    function Heading({ c, size }) {
    return (
        <h2 style={{ fontSize: size, fontWeight: c.bold ? 700 : 400, fontStyle: c.italic ? 'italic' : 'normal', whiteSpace: 'pre-line', lineHeight: 1.15, marginBottom: 16 }}>
        {richMark(c.heading, c.highlight)}
        </h2>
    );
    }

    function Layout({ section, device, screenName, mobile, websiteId, wrap }) {
    const { kind, content: c, children = [] } = section;
    const [status, setStatus] = useState('');
    const count = mobile ? 1 : Math.min(6, Math.max(1, Number(c.count) || 2));
    const style = {
        display: 'flex', gap: 16, flexDirection: 'column', minWidth: 0, minHeight: 0,
        ...((kind === 'columns' || kind === 'grid') && { display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(max(min(160px, 100%), calc((100% - ${(count - 1) * 16}px) / ${count})), 1fr))` }),
        ...(kind === 'row' && { flexDirection: mobile ? 'column' : 'row', flexWrap: 'wrap' }),
        ...(kind === 'flex' && { flexDirection: mobile ? 'column' : c.direction, justifyContent: c.justify, flexWrap: 'wrap' }),
        ...((kind === 'container' || kind === 'inner') && { maxWidth: Number(c.width) || undefined, width: '100%', margin: '0 auto' }),
        ...(kind === 'overlay' && { minHeight: Number(c.height) || 320, justifyContent: 'center', padding: 24, color: '#fff', background: `linear-gradient(#0008, #0008), url("${c.image}") center/cover` }),
    };
    const wraps = WRAPS.includes(kind);
    if (wraps) Object.assign(style, { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', alignContent: kind === 'overlay' ? 'center' : 'flex-start', columnGap: 0 });
    const inner = children.map((child) => {
        const node = <Section key={child.id} section={child} device={device} websiteId={websiteId} wrap={wrap} framed={wraps} />;
        const item = wrap ? wrap(child, node) : node;
        return kind === 'row' ? <div key={child.id} style={{ flex: mobile ? 'none' : '1 1 180px', minWidth: 0 }}>{item}</div> : <div key={child.id} style={{ minWidth: 0, minHeight: 0, ...(wraps && boxStyle(child.design, screenName)) }}>{item}</div>;
    });
    if (!children.length && wrap) inner.push(<p key="empty" style={{ border: '1px dashed #999', padding: 16, width: '100%' }}>Empty {kind}: select it, then add elements</p>);
    if (kind !== 'form') return <div style={style}>{inner}</div>;

    async function submit(e) {
        e.preventDefault();
        if (wrap) return setStatus('Submissions work in Preview and on the live site');
        const form = e.currentTarget;
        const data = Object.fromEntries([...new FormData(form)].filter(([k]) => k !== 'password'));
        setStatus('Sending...');
        const envBase = (process.env.NEXT_PUBLIC_BACKEND_URL || '').replace(/\/+$/, '');
        const isLocalhost = typeof window !== 'undefined' && window.location.hostname === 'localhost';
        const base = envBase ? envBase : (isLocalhost ? 'http://localhost:5000' : '');
        const res = await fetch(`${base}/api/forms`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pageId: section.pageId, form: c.name, data }) }).catch(() => null);
        if (res?.ok) form.reset();
        setStatus(res?.ok ? c.success : 'Could not send. Please try again.');
    }
    return <form onSubmit={submit} style={style}>{inner}<p role="status" style={{ width: '100%' }}>{status}</p></form>;
    }

export default function Section({ section, device, websiteId, wrap, framed }) {
    const screen = useScreen(device);
    const { kind, content: c, design: d, adv, hidden } = section || {};
    if (!section || !kind) return null;
    if (hidden || (adv?.hide?.[screen])) return null;
    const dd = d || {};
    const cc = c || {};
    const aa = adv || {};
    const sizeName = dd.sizes?.[screen] || dd.sizes?.desktop || dd.size;
    const base = SIZES[sizeName] || SIZES.Normal;
    const mobile = screen === 'mobile';
    const collapsed = !!dd.collapsed;
    const sz = getSize(dd, screen);
    const data = Object.fromEntries((aa.attrs || []).filter((a) => a.n).map((a) => [`data-${a.n.toLowerCase().replace(/[^a-z0-9-]/g, '')}`, a.v]));
    if (!wrap && aa.anim && aa.anim !== 'none') Object.assign(data, { 'data-anim': aa.anim, 'data-anim-duration': aa.animDuration, 'data-anim-delay': aa.animDelay });
    const hasImage = dd.bg === 'image' && !!dd.bgImage;
    const background = dd.bg === 'color' ? dd.bgColor : 'transparent';
    const effect = hasImage ? dd.overlay : '';
    const strength = dd.overlayStrength ?? 50;
    const textColor = dd.color || (effect === 'dark' ? '#ffffff' : undefined);
    const align = dd.headerAlign || dd.align;
    const padX = dd.padX === '' || dd.padX == null ? 24 : Number(dd.padX);
    const layer = { position: 'absolute', inset: 0 };
    const backdrop = hasImage && (
        <div aria-hidden="true" style={{ ...layer, zIndex: -1, overflow: 'hidden', borderRadius: 'inherit', pointerEvents: 'none' }}>
            <div style={{ ...layer, inset: effect === 'blur' ? -32 : 0, background: `url("${dd.bgImage}") center/cover`, filter: effect === 'blur' ? `blur(${strength / 5}px)` : undefined }} />
            {effect === 'dark' && <div style={{ ...layer, background: `rgba(0,0,0,${strength / 100})` }} />}
        </div>
    );
    const button = cc.button && <a href={link(cc.link, websiteId)} className="cms-btn" style={{ marginTop: 16 }}>{cc.button}</a>;
    const split = kind === 'hero' || kind === 'imageText';
    const rows = (cc.items || '').split('\n').filter(Boolean).map((l) => l.split('|').map((x) => x.trim()));
    const flexAlign = { left: 'flex-start', center: 'center', right: 'flex-end' }[align];
    const own = ['button', 'submit', 'picture', 'icon'].includes(kind) && { alignItems: flexAlign || 'flex-start' };
    const maxContent = { narrow: 560, normal: 760, wide: 960 }[dd.contentWidth];
    const at = `.s-${section.id}`;
    const hasFont = dd.font && dd.font !== 'inherit';
    const rules = [
        hasFont && fontImport(dd.font),
        hasFont && `${at} :is(h1,h2,h3,h4,h5,h6,button,input,select,textarea){font-family:inherit}`,
        dd.buttonColor && `${at} .cms-btn{background:${dd.buttonColor.replace(/[^#\w]/g, '')} !important;color:#fff !important}`,
        textColor && `${at} a:not(.cms-btn){color:inherit}`,
        ['left', 'center', 'right'].includes(align) && `${at},${at} *{text-align:${align} !important}`,
        sizeName && sizeName !== 'Normal' && `${at} h3{font-size:1.5em}${at} :is(h4,h5,h6){font-size:1.15em}`,
    ].filter(Boolean).join('');
    const btnCss = rules && <style>{rules}</style>;
    // one wrapper controls content width for every kind of section
    const limit = (node) => <div style={{ width: '100%', minWidth: 0, maxWidth: maxContent, marginLeft: 'auto', marginRight: 'auto', display: 'flex', flexDirection: 'column' }}>{node}</div>;
    const cls = `s-${section.id} ${aa.className || ''}`;
    const px = (v) => (/^\d+(\.\d+)?$/.test(v) ? `${v}px` : v || undefined);
    const shellStyle = {
        background, color: textColor, fontFamily: fontStack(dd.font), fontSize: base, position: 'relative', isolation: 'isolate',
        padding: `${dd.padTop?.[screen] ?? dd.pad?.[screen] ?? 24}px ${dd.padX ?? 24}px ${dd.padBottom?.[screen] ?? dd.pad?.[screen] ?? 24}px`,
        marginTop: Number(dd.marginTop) || undefined, marginBottom: Number(dd.marginBottom) || undefined, display: dd.display === 'none' ? 'none' : 'flex', flexDirection: 'column',
        justifyContent: dd.vertical || undefined, textAlign: align || undefined, borderRadius: Number(dd.radius) || undefined,
        border: Number(dd.borderWidth) ? `${Number(dd.borderWidth)}px solid ${dd.borderColor || '#d1d5db'}` : undefined,
        boxShadow: dd.shadow ? { s: '0 2px 6px #0002', l: '0 18px 48px #0004' }[dd.shadow] || '0 8px 24px #0002' : undefined,
        // height is a floor, so content is never clipped or overlapped
        ...(wrap || framed ? { width: '100%' } : boxStyle(dd, screen)),
        minWidth: wrap ? 0 : px(sz.minWidth) || 0, minHeight: px(sz.height) || px(sz.minHeight) || 0,
        maxHeight: px(sz.maxHeight), overflow: sz.maxHeight ? 'auto' : undefined,
        ...(!wrap && sz.maxWidth && { maxWidth: `min(100%, ${px(sz.maxWidth)})` }),
        boxSizing: 'border-box', overflowWrap: 'anywhere',
    };
    const content = (
        <div style={contentStyle}>
            {collapsed ? (
                <div style={{ textAlign: align || 'center', padding: '8px 0' }}>
                    <Heading c={c} size={base * (mobile ? 1.5 : 2)} />
                </div>
            ) : split ? (
                <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', flexDirection: mobile ? 'column' : kind === 'imageText' ? 'row-reverse' : 'row', width: '100%', minWidth: 0 }}>
                    <div style={{ flex: mobile ? 'none' : '1 1 260px', minWidth: 0 }}><Heading c={c} size={base * (mobile ? 2 : 2.8)} /><p style={{ overflowWrap: 'break-word' }}>{rich(c.text)}</p>{button}</div>
                    {c.image && <img src={c.image} alt={c.alt} style={{ flex: mobile ? 'none' : '1 1 260px', minWidth: 0, width: '100%', height: 'auto', maxWidth: '100%', objectFit: 'contain', borderRadius: 12 }} />}
                </div>
            ) : (
                <div style={{ textAlign: align || 'center', width: '100%', minWidth: 0 }}>
                    <Heading c={c} size={base * 2} />
                    {c.text && <p style={{ overflowWrap: 'break-word' }}>{rich(c.text)}</p>}
                    {button}
                    {c.items !== undefined && (
                        <div style={{ display: 'grid', gap: 20, marginTop: 24, width: '100%', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))' }}>
                            {rows.map(([title, text, media], i) => (
                                <div key={i} style={{ border: '1px solid #e5e7eb', borderRadius: 12, padding: 20, minWidth: 0 }}>
                                    {media && (kind === 'features' ? <div style={{ fontSize: 32 }}><Glyph name={media} size={32} /></div> : <img src={media} alt={title} style={{ width: '100%', height: 'auto', maxWidth: '100%', objectFit: 'cover', borderRadius: 8 }} />)}
                                    <strong style={{ overflowWrap: 'break-word' }}>{title}</strong>
                                    <p style={{ overflowWrap: 'break-word' }}>{text}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
    if (ELEMENTS[kind]) {
        return (
            <div {...data} id={aa.anchor || undefined} className={cls} style={shellStyle}>{btnCss}{backdrop}
                {limit(LAYOUTS.includes(kind)
                    ? <Layout section={section} device={device} screenName={screen} mobile={mobile} websiteId={websiteId} wrap={wrap} />
                    : <div style={{ ...contentStyle, ...own }}><Element kind={kind} c={c} id={section.id} websiteId={websiteId} /></div>)}
            </div>
        );
    }
    return <section {...data} id={aa.anchor || undefined} className={cls} style={shellStyle}>{btnCss}{backdrop}{limit(content)}</section>;
}
