export const DEFAULTS = {
  primary: '#000000', secondary: '#000000', text: '#000000', background: '#ffffff', link: '#000000',
  gradient: { enabled: false, type: 'linear', color1: '#ffffff', color2: '#000000' },
  heading: { fontFamily: 'Inter', fontWeight: '700', lineHeight: '1.2', letterSpacing: '0px', h1: '40px', h2: '32px', h3: '24px', h4: '20px', h5: '18px', h6: '16px' },
  body: { fontFamily: 'Inter', fontSize: '16px', tabletSize: '16px', mobileSize: '15px', lineHeight: '1.6' },
  button: { type: 'filled', background: '#000000', color: '#ffffff', hover: '#333333', active: '#111111', border: '1px solid transparent', padding: '10px 20px', borderRadius: '6px', fontWeight: '600', shadow: 'none', transition: '0.2s', disabledOpacity: '0.5' },
};
export const FONTS = ['Inter', 'Roboto', 'Poppins', 'Lato', 'Montserrat', 'DM Sans', 'Playfair Display', 'Arial', 'Georgia'];
export const withDefaults = (g = {}) => ({ ...DEFAULTS, ...g, gradient: { ...DEFAULTS.gradient, ...(g && g.gradient) }, heading: { ...DEFAULTS.heading, ...(g && g.heading) }, body: { ...DEFAULTS.body, ...(g && g.body) }, button: { ...DEFAULTS.button, ...(g && g.button) } });

export const gradientColors = (g) => (g.colors?.length > 1 ? g.colors : [g.color1, g.color2]);

// device: the builder forces a screen size; live pages use media queries
export function themeCss(g, device) {
  const { heading: h, body: b, button: x, ...c } = withDefaults(g);
  const grad = (g && g.gradient) || DEFAULTS.gradient;
  const bg = grad.enabled ? `${grad.type}-gradient(${gradientColors(grad).join(', ')})` : c.background;
  const btnType = x.type === 'filled' ? `background:${x.background};color:${x.color}` : x.type === 'dark' ? 'background:#111827;color:#fff' : x.type === 'outline' ? `background:transparent;color:${x.color};border:1px solid currentColor` : `background:transparent;color:${x.color};text-decoration:underline`;
  const google = [...new Set([h.fontFamily, b.fontFamily])].filter((f) => !['Arial', 'Georgia'].includes(f) && FONTS.includes(f));
  return `${google.length ? `@import url('https://fonts.googleapis.com/css2?${google.map((f) => `family=${f.replace(/ /g, '+')}:wght@400;500;600;700;800;900`).join('&')}&display=swap');` : ''}
.site{--brand-primary:${c.primary};--brand-secondary:${c.secondary};color:${c.text};background:${bg};font-family:'${b.fontFamily}',sans-serif;font-size:${b.fontSize};line-height:${b.lineHeight}}
.site :is(h1,h2,h3,h4,h5,h6){font-family:'${h.fontFamily}',sans-serif;font-weight:${h.fontWeight};line-height:${h.lineHeight};letter-spacing:${h.letterSpacing}}
${[1, 2, 3, 4, 5, 6].map((n) => `.site h${n}{font-size:${h[`h${n}`]}}`).join('')}
.site a:not(.cms-btn){color:${c.link}}
.site .cms-btn{display:inline-block;${btnType};border:${x.border};padding:${x.padding};border-radius:${x.borderRadius};font-weight:${x.fontWeight};box-shadow:${x.shadow};transition:${x.transition}}
.site .cms-btn:hover{background:${x.hover}}.site .cms-btn:active{background:${x.active}}.site .cms-btn:disabled{opacity:${x.disabledOpacity}}
.cms-el{box-sizing:border-box}
.site img,.site video,.site iframe{max-width:100%}
.site p,.site li,.site blockquote,.site h1,.site h2,.site h3,.site h4,.site h5,.site h6{overflow-wrap:break-word}
.site [class*="flex"] > *{min-width:0}
.site [class*="grid"] > *{min-width:0}
${!device ? `@media(max-width:1024px){.site{font-size:${b.tabletSize}}}\n@media(max-width:768px){.site{font-size:${b.mobileSize}}}` : device === 'desktop' ? '' : `.site{font-size:${device === 'tablet' ? b.tabletSize : b.mobileSize}}`}`;
}
