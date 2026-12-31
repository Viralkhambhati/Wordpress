'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';
import { Check } from 'lucide-react';

const MEDIA_CARD = 'relative group rounded-xl border border-gray-100 overflow-hidden cursor-pointer hover:border-black';
const SELECTED_CARD = 'relative group rounded-xl border border-black overflow-hidden cursor-pointer';
const PRIMARY = 'rounded-lg bg-black px-3 py-1.5 text-xs font-medium text-white hover:bg-gray-700';

export function MediaPicker({ open, onClose, onPick, websiteId }) {
  const [media, setMedia] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const selected = useRef(null);

  const load = useCallback(async () => {
    if (!websiteId) return;
    setLoading(true);
    try {
      const list = await api.media.list(websiteId);
      setMedia(list);
    } finally { setLoading(false); }
  }, [websiteId]);

  useEffect(() => { if (open) load(); }, [open, load]);

  const pick = (url) => { selected.current = url; onPick(url); onClose(); };

  return (
    open && (
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col border border-gray-100">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-black">Media Library</h2>
            <button type="button" onClick={onClose} className="rounded-lg hover:bg-gray-100 px-3 py-1.5 text-sm text-gray-600">Close</button>
          </div>
          <div className="p-4 border-b border-gray-100">
            <input
              type="text"
              placeholder="Search media..."
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-black focus:ring-2 focus:ring-black outline-none"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            {loading ? <div className="flex items-center justify-center py-10 text-sm text-gray-500">Loading...</div> : (
              media.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <p className="text-gray-500 text-sm">No media uploaded yet.</p>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {media
                    .filter((m) => !query || m.originalName.toLowerCase().includes(query.toLowerCase()))
                    .map((m) => (
                      <div
                        key={m.id}
                        className={selected.current === m.url ? SELECTED_CARD : MEDIA_CARD}
                        onClick={() => pick(m.url)}
                      >
                        {m.mimeType.startsWith('video/') ? (
                          <div className="aspect-video bg-gray-100 relative overflow-hidden">
                            <img src={m.url} alt={m.originalName} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                              <span className="text-white text-xs font-medium bg-black/60 rounded px-2 py-0.5">Video</span>
                            </div>
                          </div>
                        ) : (
                          <img src={m.url} alt={m.originalName} className="w-full h-32 object-cover" />
                        )}
                        {selected.current === m.url && <div className="absolute top-2 left-2 bg-black text-white text-[10px] rounded px-1 py-0.5">Selected</div>}
                        <div className="p-2">
                          <p className="text-xs text-black truncate">{m.originalName}</p>
                          <p className="text-[10px] text-gray-500">{Math.round(m.size / 1024)} KB</p>
                        </div>
                      </div>
                    ))}
                </div>
              )
            )}
          </div>
        </div>
      </div>
    )
  );
}
