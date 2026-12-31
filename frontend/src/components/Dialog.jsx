'use client';

import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';

// Custom cards instead of the browser's alert / confirm / prompt popups.
const Ctx = createContext(null);
export const useDialog = () => useContext(Ctx);

function Card({ d, done }) {
  const ref = useRef(null);
  const field = useRef(null);
  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);
  const cancel = () => done(d.type === 'prompt' ? null : false);
  const submit = (e) => {
    e.preventDefault();
    done(d.type === 'prompt' ? field.current.value : true);
  };
  return (
    <dialog ref={ref} onCancel={(e) => { e.preventDefault(); cancel(); }} className="m-auto w-[min(26rem,92vw)] rounded-2xl border border-gray-200 bg-white p-0 text-gray-900 shadow-2xl backdrop:bg-black/50">
      <form onSubmit={submit} className="space-y-4 p-6 text-left">
        <h2 className="text-lg font-semibold">{d.title}</h2>
        {d.message && <p className="break-words text-sm text-gray-600">{d.message}</p>}
        {d.type === 'prompt' && <input ref={field} autoFocus defaultValue={d.value} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />}
        <div className="flex justify-end gap-2">
          {d.type !== 'alert' && <button type="button" onClick={cancel} className="rounded-lg border border-gray-200 px-4 py-2 text-sm hover:bg-gray-50">Cancel</button>}
          <button type="submit" className={`rounded-lg px-4 py-2 text-sm text-white ${d.danger ? 'bg-red-600 hover:bg-red-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}>{d.ok || 'OK'}</button>
        </div>
      </form>
    </dialog>
  );
}

export function DialogProvider({ children }) {
  const [queue, setQueue] = useState([]);
  const api = useMemo(() => {
    const open = (type, options) => new Promise((resolve) => setQueue((q) => [...q, { ...options, type, resolve, key: crypto.randomUUID() }]));
    return {
      alert: (message, title = 'Something went wrong') => open('alert', { title, message }),
      confirm: (options) => open('confirm', options),
      prompt: (options) => open('prompt', options),
    };
  }, []);
  const current = queue[0];
  const done = (result) => { current.resolve(result); setQueue((q) => q.slice(1)); };
  return (
    <Ctx.Provider value={api}>
      {children}
      {current && <Card key={current.key} d={current} done={done} />}
    </Ctx.Provider>
  );
}
