'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

export default function PublishSite({ websiteId }) {
  const [site, setSite] = useState(null);

  useEffect(() => {
    api.websites.get(websiteId).then(setSite).catch(() => {});
  }, [websiteId]);

  if (!site) return null;
  const live = site.status === 'published';

  async function toggle() {
    try {
      if (!live && !(await api.pages.list(websiteId)).some((p) => p.status === 'published')) return window.alert('Publish at least one page first.');
      if (live && !window.confirm('Take the website offline?')) return;
      setSite(await api.websites.update(websiteId, { status: live ? 'draft' : 'published' }));
    } catch (e) { window.alert(e.message); }
  }

  return (
    <span className="inline-flex items-center gap-3 text-sm">
      {live && <a href={`/${site.slug}`} target="_blank" rel="noreferrer" className="text-violet-600 underline">/{site.slug}</a>}
      <button type="button" onClick={toggle} className={`rounded-lg px-4 py-1.5 ${live ? 'border border-gray-300 bg-white text-gray-800' : 'bg-green-600 text-white'}`}>{live ? 'Unpublish website' : 'Publish website'}</button>
    </span>
  );
}
