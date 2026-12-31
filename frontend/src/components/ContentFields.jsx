'use client';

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
          <div className="flex justify-between"><b>Item {i + 1}</b><span className="flex gap-2"><button type="button" disabled={!i} onClick={() => swap(i)}>↑</button><button type="button" onClick={() => save(rows.filter((_, n) => n !== i))}>🗑</button></span></div>
          {cols.map((col, j) => (
            <div key={col}>
              <input className={inputClass} placeholder={col} value={r[j] ?? ''} onChange={(e) => set(i, j, e.target.value)} />
              {col === 'Image' && <div className="flex gap-2"><input type="file" accept="image/*" className="w-full text-xs" onChange={(e) => upload(e.target.files[0], (url) => set(i, j, url))} /><button type="button" className={btnClass} onClick={() => pick((url) => set(i, j, url))}>Library</button></div>}
            </div>
          ))}
        </div>
      ))}
      <button type="button" className={btnClass} onClick={() => save([...rows, cols.map((c, j) => (j ? '' : c === 'Image' ? IMG : 'New item'))])}>+ Add item</button>
    </div>
  );
}
