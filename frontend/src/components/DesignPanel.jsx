'use client';

import { FONT_OPTIONS } from '@/lib/fonts';
import { AlignCenter, AlignLeft, AlignRight, Ban, ChevronDown, Droplet, Image as ImageIcon, Maximize2, Minimize2, Monitor, Moon, PaintBucket, RectangleHorizontal, Smartphone, Square, SquareDashed, Sun, Tablet, X } from 'lucide-react';

const VERTICAL = [['', 'Default'], ['flex-start', 'Top'], ['center', 'Middle'], ['flex-end', 'Bottom']];
const SPACES = [0, 8, 16, 24, 32, 48, 64, 96, 128];
const SHADOWS = { '': 'None', s: 'S', m: 'M', l: 'L' };
const STYLES = [
  ['Plain', Square, { bg: 'none', color: '', borderWidth: 0, shadow: '' }],
  ['Soft', Sun, { bg: 'color', bgColor: '#f3f4f6', color: '#000000', borderWidth: 0, shadow: '' }],
  ['Outline', SquareDashed, { bg: 'none', color: '', borderWidth: 1, borderColor: '#000000', shadow: '' }],
  ['Dark', Moon, { bg: 'color', bgColor: '#000000', color: '#ffffff', borderWidth: 0, shadow: '' }],
];
function ColorRow({ label, value, onChange }) {
  return (
    <div className="space-y-1.5">
      <p className="text-sm">{label}</p>
      <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-3 py-2 text-sm">
        <input type="color" aria-label={label} value={value || '#000000'} onChange={(e) => onChange(e.target.value)} />
        <span className="flex-1">{value || 'Default'}</span>
        {value && <button type="button" title="Reset to default" aria-label="Reset to default" onClick={() => onChange('')}><X size={16} /></button>}
      </div>
    </div>
  );
}

const select = 'w-full appearance-none rounded-xl border border-gray-200 bg-white py-2.5 pl-3 pr-9 text-sm text-black';

function Group({ title, children }) {
  return (
    <section className="space-y-3 border-t border-gray-200 pt-5 first:border-0 first:pt-0">
      {title && <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">{title}</h3>}
      {children}
    </section>
  );
}

// options: [value, label, Icon?]
function Segmented({ label, value, options, onChange, extra }) {
  return (
    <div className="space-y-1.5">
      {label && <div className="flex items-center justify-between gap-2"><p className="text-sm">{label}</p>{extra}</div>}
      <div role="group" aria-label={label} className="flex divide-x divide-gray-200 overflow-hidden rounded-xl border border-gray-200">
        {options.map(([v, text, Icon]) => (
          <button key={text} type="button" aria-pressed={value === v} onClick={() => onChange(v)} className={`flex min-w-0 flex-1 flex-col items-center gap-1 px-1 py-2 text-xs ${value === v ? 'bg-gray-100 font-semibold' : 'hover:bg-gray-50'}`}>
            {Icon && <Icon size={16} aria-hidden="true" />}
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

function Select({ label, value, options, onChange, extra }) {
  return (
    <div className="min-w-0 flex-1 space-y-1.5">
      <div className="flex items-center justify-between gap-2"><span className="text-sm">{label}</span>{extra}</div>
      <div className="relative">
        <select aria-label={label} className={select} value={value} onChange={(e) => onChange(e.target.value)}>
          {options.map(([v, text]) => <option key={text} value={v}>{text}</option>)}
        </select>
        <ChevronDown size={16} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
      </div>
    </div>
  );
}

export default function DesignPanel({ design: d, device, setDevice, change, imageField, children }) {
  const devices = (
    <span className="flex rounded-lg border border-gray-200 p-0.5">
      {[['desktop', Monitor], ['tablet', Tablet], ['mobile', Smartphone]].map(([name, Icon]) => (
        <button key={name} type="button" title={name} aria-label={name} onClick={() => setDevice(name)} className={`rounded-md p-1 ${device === name ? 'bg-gray-100' : 'text-gray-400'}`}><Icon size={15} /></button>
      ))}
    </span>
  );
  const spaces = (first) => [['', first], ...SPACES.map((n) => [String(n), `${n}px`])];
  const padding = (key, label) => (
    <Select label={label} extra={devices} value={String(d[key]?.[device] ?? '')} options={spaces('Theme default')}
      onChange={(v) => change({ [key]: { ...d[key], [device]: v === '' ? undefined : Number(v) } })} />
  );
  const border = !Number(d.borderWidth) ? 'none' : Number(d.borderWidth) > 1 ? 'strong' : 'subtle';
  const style = STYLES.find(([, , s]) => s.bg === d.bg && (s.color || '') === (d.color || '') && s.borderWidth === Number(d.borderWidth || 0));

  return (
    <div className="space-y-5">
      <Group>
        <Segmented label="Style" value={style?.[0]} options={STYLES.map(([name, Icon]) => [name, name, Icon])} onChange={(name) => change(STYLES.find((s) => s[0] === name)[2])} />
      </Group>

      <Group title="Background">
        <Segmented value={d.bg || 'none'} options={[['none', 'None', Ban], ['color', 'Colour', PaintBucket], ['image', 'Image', ImageIcon]]} onChange={(bg) => change({ bg })} />
        {d.bg === 'color' && <label className="flex items-center gap-3 rounded-xl border border-gray-200 px-3 py-2 text-sm"><input type="color" value={d.bgColor || '#ffffff'} onChange={(e) => change({ bgColor: e.target.value })} />Background colour</label>}
        {d.bg === 'image' && imageField('Background image', d.bgImage, (bgImage) => change({ bgImage }))}
        {d.bg === 'image' && d.bgImage && <>
          <Segmented label="Image effect" value={d.overlay || ''} options={[['', 'Plain', ImageIcon], ['blur', 'Blur', Droplet], ['dark', 'Dark overlay', Moon]]} onChange={(overlay) => change({ overlay })} />
          {d.overlay && <label className="block space-y-1 text-sm"><span className="flex justify-between">Strength<span>{d.overlayStrength ?? 50}%</span></span><input type="range" min="10" max="90" className="w-full accent-black" value={d.overlayStrength ?? 50} onChange={(e) => change({ overlayStrength: Number(e.target.value) })} /></label>}
        </>}
        <ColorRow label="Text colour" value={d.color} onChange={(color) => change({ color })} />
        <ColorRow label="Button colour" value={d.buttonColor} onChange={(buttonColor) => change({ buttonColor })} />
      </Group>

      <Group title="Typography">
        <Select label="Font family" value={d.font || 'inherit'} options={FONT_OPTIONS} onChange={(font) => change({ font })} />
        <Segmented label={`Font size (${device})`} extra={devices} value={d.sizes?.[device] || d.sizes?.desktop || d.size || 'Normal'} options={['XS', 'Small', 'Normal', 'Large', 'XL', '2XL'].map((n) => [n, n])} onChange={(n) => change({ sizes: { ...d.sizes, [device]: n } })} />
      </Group>

      <Group title="Spacing">
        {padding('padTop', 'Padding top')}
        {padding('padBottom', 'Padding bottom')}
        <div className="flex gap-3">
          {[['marginTop', 'Margin top'], ['marginBottom', 'Margin bottom']].map(([key, label]) => <Select key={key} label={label} value={String(d[key] ?? '')} options={spaces('Default')} onChange={(v) => change({ [key]: v })} />)}
        </div>
        <Select label="Side padding" value={String(d.padX ?? '')} options={spaces('Theme default')} onChange={(v) => change({ padX: v === '' ? '' : Number(v) })} />
      </Group>

      <Group title="Layout">
        <Segmented label="Content width" value={d.contentWidth || ''} options={[['narrow', 'Narrow', Minimize2], ['normal', 'Normal', Square], ['wide', 'Wide', RectangleHorizontal], ['', 'Full', Maximize2]]} onChange={(contentWidth) => change({ contentWidth })} />
        <Segmented label="Alignment" value={d.headerAlign || d.align || ''} options={[['left', 'Left', AlignLeft], ['center', 'Center', AlignCenter], ['right', 'Right', AlignRight]]} onChange={(v) => change({ align: v === (d.headerAlign || d.align) ? '' : v, headerAlign: '' })} />
        <Select label="Vertical position (needs height)" value={d.vertical || ''} options={VERTICAL} onChange={(vertical) => change({ vertical })} />
      </Group>

      <Group title="Border & effects">
        <Segmented label="Border" value={border} options={[['none', 'None', Ban], ['subtle', 'Subtle', SquareDashed], ['strong', 'Strong', Square]]}
          onChange={(v) => change(v === 'none' ? { borderWidth: 0 } : { borderWidth: v === 'strong' ? 2 : 1, borderColor: v === 'strong' ? '#000000' : '#e5e7eb' })} />
        <Select label="Corner radius" value={String(d.radius ?? '')} options={[['', 'Default'], ['0', 'None'], ['4', 'Small'], ['8', 'Medium'], ['16', 'Large'], ['24', 'Extra large']]} onChange={(radius) => change({ radius })} />
        <Segmented label="Shadow" value={d.shadow === true ? 'm' : d.shadow || ''} options={Object.entries(SHADOWS)} onChange={(shadow) => change({ shadow })} />
      </Group>

      <Group title="Size and position">{children}</Group>
    </div>
  );
}
