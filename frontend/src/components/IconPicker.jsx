'use client';

import { useState } from 'react';
import { ICONS } from './icons';

export default function IconPicker({ value, onChange }) {
  const [query, setQuery] = useState('');
  return (
    <div className="space-y-2 text-sm">
      <span>Icon</span>
      <input aria-label="Search icons" placeholder="Search icons..." value={query} onChange={(e) => setQuery(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2" />
      <div className="grid max-h-44 grid-cols-6 gap-1 overflow-y-auto rounded-lg border border-gray-200 p-2">
        {Object.entries(ICONS).filter(([name]) => name.toLowerCase().includes(query.trim().toLowerCase())).map(([name, Icon]) => (
          <button key={name} type="button" title={name} aria-label={name} aria-pressed={value === name} onClick={() => onChange(name)} className={`flex aspect-square items-center justify-center rounded-md ${value === name ? 'bg-black text-white' : 'hover:bg-gray-100'}`}><Icon size={18} /></button>
        ))}
      </div>
    </div>
  );
}
