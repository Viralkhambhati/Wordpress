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

// highlight is applied to the visible text, so it never cuts a {{style:...}} token apart
export function richMark(value, highlight) {
  const word = plain(highlight).trim();
  if (!word) return rich(value);
  const text = plain(value);
  const ranges = [];
  for (let i = text.indexOf(word); i >= 0; i = text.indexOf(word, i + word.length)) ranges.push([i, i + word.length]);
  const parts = String(value ?? '').split(TOKEN);
  let pos = 0;
  return parts.map((p, i) => {
    if (i % 3 === 1) return null;
    const start = pos;
    pos += p.length;
    const cuts = [...new Set([0, p.length, ...ranges.flat().map((n) => n - start).filter((n) => n > 0 && n < p.length)])].sort((a, b) => a - b);
    const body = cuts.slice(0, -1).map((a, k) => {
      const piece = p.slice(a, cuts[k + 1]);
      return ranges.some(([x, y]) => start + a >= x && start + a < y)
        ? <mark key={k} style={{ background: 'linear-gradient(transparent 70%, #fcd58a 70%)', color: 'inherit' }}>{piece}</mark>
        : piece;
    });
    if (i % 3 === 0) return <span key={i}>{body}</span>;
    const s = parseStyle(parts[i - 1]);
    const url = s.l && safeUrl(s.l);
    const Tag = url ? 'a' : 'span';
    return <Tag key={i} href={url} style={cssOf(s)}>{body}</Tag>;
  });
}
