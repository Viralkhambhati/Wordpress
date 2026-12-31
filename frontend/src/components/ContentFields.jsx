'use client';
import IconPicker from './IconPicker';
import { ArrowUp, Trash2, Plus } from 'lucide-react';

const IMG = 'https://placehold.co/800x500';
const COLUMNS = {
  features: ['Title', 'Description', 'Icon'], cards: ['Title', 'Description', 'Image'], testimonials: ['Name, role', 'Quote', 'Image'],
  team: ['Name', 'Role', 'Image'], stats: ['Number', 'Label'], reviews: ['Quote', 'Name', 'Image'], pricing: ['Plan', 'Price', 'Features (comma separated)'],
  logos: ['Image'], gallery: ['Image'], masonry: ['Image'], carousel: ['Image'], videos: ['Video URL'], accordion: ['Question', 'Answer'],
  tabs: ['Tab name', 'Content'], progress: ['Label', 'Percent'], timeline: ['Title', 'Description'], list: ['Title', 'Description'],
  posts: ['Title', 'Summary', 'Image', 'Link'], f_select: ['Option'], f_radio: ['Option'],
};
export const OPTIONS = {
  level: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'], direction: ['row', 'column', 'row-reverse', 'column-reverse'],
  justify: ['flex-start', 'center', 'flex-end', 'space-between', 'space-around'], count: ['2', '3', '4', '5', '6'],
  perView: ['1', '2', '3', '4'], style: ['solid', 'outline'],
};

export function ListField({ kind, value, onChange, inputClass, btnClass, upload, pick }) {
  const cols = COLUMNS[kind] || ['Title', 'Description', 'Extra'];
  const rows = value ? value.split('\n').map((l) => l.split(/ ?\| ?/)) : [];
  const save = (next) => onChange(next.map((r) => r.join(' | ')).join('\n'));
  const set = (i, j, v) => save(rows.map((r, n) => (n === i ? cols.map((_, k) => (k === j ? v.replace(/[|\n]/g, ' ') : r[k] ?? '')) : r)));
  const swap = (i) => { const next = [...rows]; [next[i - 1], next[i]] = [next[i], next[i - 1]]; save(next); };
  return (
    <div className="space-y-2 text-sm">
      {rows.map((r, i) => (
        <div key={i} className="space-y-1 rounded-lg border p-2">
          <div className="flex justify-between"><b>Item {i + 1}</b><span className="flex gap-2"><button type="button" disabled={!i} onClick={() => swap(i)} aria-label="Move up"><ArrowUp size={14} /></button><button type="button" onClick={() => save(rows.filter((_, n) => n !== i))} aria-label="Delete"><Trash2 size={14} /></button></span></div>
          {cols.map((col, j) => (
            <div key={col}>
              {col !== 'Icon' && <input className={inputClass} placeholder={col} value={r[j] ?? ''} onChange={(e) => set(i, j, e.target.value)} />}
              {col === 'Icon' && <IconPicker value={r[j]} onChange={(name) => set(i, j, name)} />}
              {col === 'Image' && <div className="flex gap-2 items-center"><div className="flex-1 w-full text-xs truncate bg-gray-100 rounded px-2 py-1">{r[j] ? r[j].split('/').pop() : 'Image'}</div><input type="file" accept="image/*" className="hidden" id={`img-${kind}-${i}-${j}`} onChange={(e) => upload(e.target.files[0], (url) => set(i, j, url))} /><button type="button" className={btnClass} onClick={() => pick((url) => set(i, j, url))}>Library</button><button type="button" className={btnClass} onClick={() => document.getElementById(`img-${kind}-${i}-${j}`)?.click()}>Browse</button></div>}
            </div>
          ))}
        </div>
      ))}
      <button type="button" className={btnClass} onClick={() => save([...rows, cols.map((c, j) => (j ? '' : c === 'Image' ? IMG : 'New item'))])}><Plus size={14} className="inline align-[-2px]" aria-hidden="true" /> Add item</button>
    </div>
  );
}
