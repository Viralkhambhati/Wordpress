'use client';

import { useEffect, useState } from 'react';
import SiteNav from '@/components/SiteNav';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';

const field = 'mt-1.5 block w-full rounded-lg border border-black bg-white px-3 py-2.5 text-sm text-black outline-none focus:ring-2 focus:ring-black';

export default function Contact() {
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [service, setService] = useState('');
  const [status, setStatus] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get('service');
    api.public.services().then((list) => {
      setServices(list);
      if (list.some((s) => s.name === wanted)) setService(wanted);
    }).catch(() => {});
  }, []);

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setSending(true);
    setStatus('');
    try {
      await api.public.contact({ ...Object.fromEntries(new FormData(form)), service });
      form.reset();
      setService('');
      setStatus('Message sent. We will reply by email.');
    } catch (err) {
      setStatus(err.message);
    }
    setSending(false);
  }

  return (
    <div className="min-h-screen bg-white text-black">
      <SiteNav current="/contact" />
      <main className="mx-auto grid max-w-5xl gap-10 px-5 py-14 md:grid-cols-[1fr_1.3fr]">
        <div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">Contact us</h1>
          <p className="mt-4">Tell us what you need. Pick a service if your question is about one.</p>
        </div>
        <form key={user?.id || 'guest'} onSubmit={submit} className="space-y-5 rounded-xl border border-black p-6 sm:p-8">
          <label className="block text-sm font-medium">Name<input name="name" required maxLength={100} defaultValue={user?.name || ''} className={field} /></label>
          <label className="block text-sm font-medium">Email<input name="email" type="email" required maxLength={200} defaultValue={user?.email || ''} className={field} /></label>
          <label className="block text-sm font-medium">Service
            <select value={service} onChange={(e) => setService(e.target.value)} className={field}>
              <option value="">General question</option>
              {services.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">Message<textarea name="message" required maxLength={2000} rows={5} className={field} /></label>
          <button type="submit" disabled={sending} className="w-full rounded-lg bg-black py-3 text-sm font-semibold text-white disabled:opacity-60">{sending ? 'Sending...' : 'Send message'}</button>
          <p role="status" className="text-sm font-medium">{status}</p>
        </form>
      </main>
    </div>
  );
}
