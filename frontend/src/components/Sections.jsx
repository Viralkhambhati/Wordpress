    'use client';

    import { useEffect, useState } from 'react';
    import { link } from './Chrome';

    const item = 'Title one | Description | \nTitle two | Description | \nTitle three | Description | ';
    export const KINDS = {
    hero: { label: 'Hero', hint: 'Heading, text, button and image', content: { heading: 'Your main headline', text: 'Supporting text', button: 'Get started', link: '#', image: '', alt: '' } },
    imageText: { label: 'Image + Text', hint: 'Image beside heading and text', content: { heading: 'Tell your story', text: 'Describe it here', button: 'Read more', link: '#', image: '', alt: '' } },
    features: { label: 'Features', hint: 'Grid: title | text | icon', content: { heading: 'Features', items: item } },
    cards: { label: 'Cards', hint: 'Cards: title | text | image URL', content: { heading: 'Services', items: item } },
    testimonials: { label: 'Testimonials', hint: 'Name, role | quote | photo URL', content: { heading: 'What customers say', items: 'Name, Role | Great service | ' } },
    cta: { label: 'Call to Action', hint: 'Short prompt with a button', content: { heading: 'Ready to start?', text: 'Join us today', button: 'Contact us', link: '#' } },
    };
    export const SIZES = { XS: 12, Small: 14, Normal: 16, Large: 18, XL: 20, '2XL': 24 };

    export function createSection(kind) {
    return {
        id: crypto.randomUUID(), type: 'section', kind, hidden: false,
        content: { highlight: '', bold: true, italic: false, ...KINDS[kind].content },
        design: { bg: 'none', bgColor: '#f8f5ff', bgImage: '', color: '', font: 'inherit', size: 'Normal', pad: { desktop: 64, tablet: 48, mobile: 32 } },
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

    function Heading({ c, size }) {
    const words = c.highlight?.trim();
    const parts = words ? c.heading.split(words) : [c.heading];
    return (
        <h2 style={{ fontSize: size, fontWeight: c.bold ? 700 : 400, fontStyle: c.italic ? 'italic' : 'normal', whiteSpace: 'pre-line', lineHeight: 1.15, marginBottom: 16 }}>
        {parts.map((p, i) => <span key={i}>{i > 0 && <mark style={{ background: 'linear-gradient(transparent 70%, #fcd58a 70%)', color: 'inherit' }}>{words}</mark>}{p}</span>)}
        </h2>
    );
    }

    export default function Section({ section, device, websiteId }) {
    const screen = useScreen(device);
    const { kind, content: c, design: d, adv, hidden } = section;
    if (hidden || adv.hide[screen]) return null;
    const base = SIZES[d.size];
    const mobile = screen === 'mobile';
    const data = Object.fromEntries(adv.attrs.filter((a) => a.n).map((a) => [`data-${a.n.toLowerCase().replace(/[^a-z0-9-]/g, '')}`, a.v]));
    const background = d.bg === 'color' ? d.bgColor : d.bg === 'image' && d.bgImage ? `url("${d.bgImage}") center/cover` : 'transparent';
    const button = c.button && <a href={link(c.link, websiteId)} className="cms-btn" style={{ marginTop: 16 }}>{c.button}</a>;
    const split = kind === 'hero' || kind === 'imageText';
    const rows = (c.items || '').split('\n').filter(Boolean).map((l) => l.split('|').map((x) => x.trim()));
    return (
        <section {...data} id={adv.anchor || undefined} className={adv.className} style={{ background, color: d.color || undefined, fontFamily: d.font, fontSize: base, padding: `${d.pad[screen]}px 24px` }}>
        {split ? (
            <div style={{ display: 'flex', gap: 32, alignItems: 'center', flexDirection: mobile ? 'column' : kind === 'imageText' ? 'row-reverse' : 'row' }}>
            <div style={{ flex: 1 }}><Heading c={c} size={base * (mobile ? 2 : 2.8)} /><p>{c.text}</p>{button}</div>
            {c.image && <img src={c.image} alt={c.alt} style={{ flex: 1, minWidth: 0, width: '100%', borderRadius: 12 }} />}
            </div>
        ) : (
            <div style={{ textAlign: 'center' }}>
            <Heading c={c} size={base * 2} />
            {c.text && <p>{c.text}</p>}
            {button}
            {c.items !== undefined && (
                <div style={{ display: 'grid', gap: 20, marginTop: 24, gridTemplateColumns: `repeat(${mobile ? 1 : screen === 'tablet' ? 2 : 3}, minmax(0, 1fr))` }}>
                {rows.map(([title, text, media], i) => (
                    <div key={i} style={{ border: '1px solid #e5e7eb', borderRadius: 12, padding: 20 }}>
                    {media && (kind === 'features' ? <div style={{ fontSize: 32 }}>{media}</div> : <img src={media} alt={title} style={{ width: '100%', borderRadius: 8 }} />)}
                    <strong>{title}</strong><p>{text}</p>
                    </div>
                ))}
                </div>
            )}
            </div>
        )}
        </section>
    );
    }
