'use client';
import { Bold, Italic, Link as LinkIcon, Baseline, Undo2, Redo2 } from 'lucide-react';

import { useEffect, useRef, useState } from 'react';
import { useDialog } from './Dialog';
import { TOKEN, cssOf, parseStyle, plain } from './rich';

// value <-> list of { ch, s } (one entry per character)
const toChars = (value) => String(value ?? '').split(TOKEN).flatMap((p, i, parts) => (i % 3 === 1 ? [] : [...p].map((ch) => ({ ch, s: i % 3 === 2 ? parts[i - 1] : '' }))));
const toRuns = (chars) => chars.reduce((runs, { ch, s }) => {
  const last = runs[runs.length - 1];
  if (last && last.s === s) last.text += ch;
  else runs.push({ s, text: ch });
  return runs;
}, []);
const toValue = (chars) => toRuns(chars).map(({ s, text }) => (s ? `{{${s}:${text}}}` : text)).join('');

// reads the editable box back, keeping each piece's data-s styles
function read(node, s = '', out = []) {
  node.childNodes.forEach((n) => {
    if (n.nodeType === 3) [...n.textContent.replace(/[{}]/g, '')].forEach((ch) => out.push({ ch, s }));
    else if (n.nodeName === 'BR') { if (!n.dataset.skip) out.push({ ch: '\n', s }); }
    else {
      if (/^(DIV|P)$/.test(n.nodeName) && out.length) out.push({ ch: '\n', s: '' });
      read(n, n.dataset?.s ?? s, out);
    }
  });
  return out;
}

function paint(el, value) {
  el.textContent = '';
  const chars = toChars(value);
  toRuns(chars).forEach(({ s, text }) => {
    const span = document.createElement('span');
    span.dataset.s = s;
    Object.assign(span.style, JSON.parse(JSON.stringify(cssOf(parseStyle(s)))));
    span.textContent = text;
    el.appendChild(span);
  });
  // lets the caret sit on an empty last line
  if (chars[chars.length - 1]?.ch === '\n') { const br = document.createElement('br'); br.dataset.skip = '1'; el.appendChild(br); }
}

const offsetOf = (root, node, offset) => {
  const range = document.createRange();
  range.selectNodeContents(root);
  range.setEnd(node, offset);
  const box = document.createElement('div');
  box.appendChild(range.cloneContents());
  return read(box).length;
};

function select(root, a, b) {
  const range = document.createRange();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n; let pos = 0; let started = false;
  while ((n = walker.nextNode())) {
    const end = pos + n.length;
    if (!started && a <= end) { range.setStart(n, a - pos); started = true; }
    if (started && b <= end) { range.setEnd(n, b - pos); break; }
    pos = end;
  }
  if (!started) return;
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
}

const tool = 'rounded px-2 py-1 hover:bg-gray-100 disabled:text-gray-300';

export default function RichField({ label, value = '', onChange, max = 400 }) {
  const dialog = useDialog();
  const box = useRef(null);
  const last = useRef(null);
  const range = useRef([0, 0]);
  const history = useRef({ list: [value], i: 0 });
  const [, refresh] = useState(0);
  const [hint, setHint] = useState('');

  useEffect(() => {
    if (value !== last.current) { paint(box.current, value); last.current = value; }
  }, [value]);

  useEffect(() => {
    const remember = () => {
      const sel = window.getSelection();
      if (!sel.rangeCount || !box.current?.contains(sel.anchorNode) || !box.current.contains(sel.focusNode)) return;
      const r = sel.getRangeAt(0);
      range.current = [offsetOf(box.current, r.startContainer, r.startOffset), offsetOf(box.current, r.endContainer, r.endOffset)];
    };
    document.addEventListener('selectionchange', remember);
    return () => document.removeEventListener('selectionchange', remember);
  }, []);

  const emit = (next) => {
    const h = history.current;
    h.list = [...h.list.slice(0, h.i + 1), next];
    h.i = h.list.length - 1;
    last.current = next;
    onChange(next);
    refresh((n) => n + 1);
  };

  const input = () => {
    const chars = read(box.current);
    if (chars.length > max) { paint(box.current, last.current); return; }
    emit(toValue(chars));
  };

  const travel = (by) => {
    const h = history.current;
    h.i = Math.max(0, Math.min(h.list.length - 1, h.i + by));
    last.current = h.list[h.i];
    paint(box.current, h.list[h.i]);
    onChange(h.list[h.i]);
    refresh((n) => n + 1);
  };

  // b and i toggle; other keys set a value, an empty value removes it
  const style = (key, val) => {
    const [a, b] = range.current;
    if (a === b) return setHint('Select some words first');
    setHint('');
    const chars = toChars(last.current);
    const off = val === undefined && chars.slice(a, b).every((c) => key in parseStyle(c.s));
    for (let i = a; i < b && i < chars.length; i += 1) {
      const s = parseStyle(chars[i].s);
      if (off || val === '') delete s[key];
      else s[key] = val;
      chars[i] = { ...chars[i], s: Object.entries(s).map(([k, v]) => (v === undefined ? k : `${k}=${v}`)).join(';') };
    }
    const next = toValue(chars);
    paint(box.current, next);
    select(box.current, a, b);
    emit(next);
  };

  const addLink = async () => {
    if (range.current[0] === range.current[1]) return setHint('Select some words first');
    const selection = range.current;
    const url = await dialog.prompt({ title: 'Add link', message: 'https://..., mailto:... or #section. Leave empty to remove the link.', value: 'https://', ok: 'Apply' });
    range.current = selection;
    if (url !== null) style('l', url && url !== 'https://' ? encodeURIComponent(url) : '');
  };

  const length = plain(value).length;
  const h = history.current;
  return (
    <div className="space-y-1 text-sm">
      <div className="flex justify-between"><span className="capitalize">{label}</span><span className="text-gray-400">{length}/{max}</span></div>
      <div className="rounded-xl border">
        <div className="flex flex-wrap items-center gap-1 border-b p-2" onMouseDown={(e) => { if (e.target.closest('button')) e.preventDefault(); }}>
          <button type="button" title="Bold" className={`${tool} font-bold`} onClick={() => style('b')} aria-label="Bold"><Bold size={14} /></button>
          <button type="button" title="Italic" className={`${tool} italic`} onClick={() => style('i')} aria-label="Italic"><Italic size={14} /></button>
          <button type="button" title="Link" className={tool} onClick={addLink} aria-label="Link"><LinkIcon size={14} /></button>
          <label title="Text colour" className={`${tool} cursor-pointer underline decoration-2`}><Baseline size={14} /><input type="color" className="sr-only" onChange={(e) => style('c', e.target.value)} /></label>
          <select title="Font" className={`${tool} w-20`} value="" onChange={(e) => style('f', e.target.value === 'Default' ? '' : e.target.value)}>
            <option value="" disabled>Font</option>
            {['Default', 'Arial', 'Georgia', 'Verdana', 'Times New Roman', 'Courier New', 'monospace'].map((f) => <option key={f}>{f}</option>)}
          </select>
          <select title="Size" className={`${tool} w-20`} value="" onChange={(e) => style('s', e.target.value === 'Default' ? '' : e.target.value)}>
            <option value="" disabled>Size</option>
            {['Default', 12, 14, 16, 18, 24, 32, 40, 48, 64].map((n) => <option key={n}>{n}</option>)}
          </select>
          <span className="ml-auto flex">
            <button type="button" title="Undo" className={tool} disabled={!h.i} onClick={() => travel(-1)} aria-label="Undo"><Undo2 size={14} /></button>
            <button type="button" title="Redo" className={tool} disabled={h.i >= h.list.length - 1} onClick={() => travel(1)} aria-label="Redo"><Redo2 size={14} /></button>
          </span>
        </div>
        <div
          ref={box} contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label={label}
          className="min-h-24 whitespace-pre-wrap break-words p-3 text-base outline-none"
          onInput={input}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); document.execCommand('insertLineBreak'); } }}
          onPaste={(e) => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); }}
        />
      </div>
      <p className="text-gray-500">{hint || 'Press Enter for a line break'}</p>
    </div>
  );
}
