'use client';

import { useState } from 'react';
import { Menu, X } from 'lucide-react';

// hamburger + slide-in drawer, shown below the md breakpoint
export default function MobileNav({ children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="md:hidden">
      <button type="button" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)} className="rounded-lg bg-black p-2 text-white"><Menu size={20} /></button>
      {open && (
        <div className="fixed inset-0 z-50 bg-black/40" onClick={() => setOpen(false)}>
          <div className="h-full w-72 max-w-[85vw] overflow-y-auto bg-white p-4 text-gray-900" onClick={(e) => { e.stopPropagation(); if (e.target.closest('a,[data-close]')) setOpen(false); }}>
            <button type="button" data-close aria-label="Close menu" className="ml-auto block p-1"><X size={20} /></button>
            {children}
          </div>
        </div>
      )}
    </div>
  );
}
