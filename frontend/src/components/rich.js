// Inline styling stored as {{b;i;c=#ff0000:some words}}. Rendered as spans, never as HTML.
export const TOKEN = /\{\{([^{}:]*):([^{}]*)\}\}/g;
export const plain = (v) => String(v ?? '').replace(TOKEN, '$2');
export const parseStyle = (str) => Object.fromEntries(String(str || '').split(';').filter(Boolean).map((x) => x.split('=')));

export function cssOf(s) {
  return {
    fontWeight: 'b' in s ? 800 : undefined, fontStyle: 'i' in s ? 'italic' : undefined,
    textDecoration: 'u' in s || 'l' in s ? 'underline' : undefined, color: s.c, backgroundColor: s.bg,
    fontSize: Number(s.s) ? `${Number(s.s)}px` : undefined, fontFamily: s.f,
  };
}

const safeUrl = (v) => {
  try { const url = decodeURIComponent(v); return /^(https?:|mailto:|tel:|#)/i.test(url) ? url : undefined; } catch { return undefined; }
};

export function rich(value) {
  const parts = String(value ?? '').split(TOKEN); 
  return parts.map((p, i) => {
    if (i % 3 === 0) return p;
    if (i % 3 === 1) return null;
    const s = parseStyle(parts[i - 1]);
    const url = s.l && safeUrl(s.l);
    const Tag = url ? 'a' : 'span';
    return <Tag key={i} href={url} style={cssOf(s)}>{p}</Tag>;
  });
}
