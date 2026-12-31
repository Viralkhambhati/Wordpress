'use client';

import Skeleton from '@/components/Skeleton';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import SiteNav from '@/components/SiteNav';
import { api } from '@/lib/api';

export default function Services() {
  const [services, setServices] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.public.services().then(setServices).catch((e) => setError(e.message));
  }, []);

  return (
    <div className="min-h-screen bg-white text-black">
      <SiteNav current="/services" />
      <main className="mx-auto max-w-5xl px-5 py-14">
        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">Services</h1>
        <p className="mt-3 max-w-xl">Choose a service and send us a message about it.</p>
        {error && <p role="alert" className="mt-8 border-l-4 border-black pl-4">{error}</p>}
        {!error && !services && <Skeleton />}
        {services?.length === 0 && <p className="mt-8 border border-dashed border-black p-10 text-center">No services have been added yet.</p>}
        <ul className="mt-10 border-t border-black">
          {services?.map((s) => (
            <li key={s.id} className="grid items-center gap-3 border-b border-black py-6 sm:grid-cols-[1fr_auto_auto] sm:gap-8">
              <div className="min-w-0 break-words">
                <h2 className="text-2xl font-semibold">{s.name}</h2>
                <p className="mt-1">{s.description}</p>
              </div>
              <p className="text-2xl font-bold">{s.price}</p>
              <Link href={`/contact?service=${encodeURIComponent(s.name)}`} className="justify-self-start rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white">Enquire</Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
