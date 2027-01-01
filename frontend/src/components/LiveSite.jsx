'use client';

import Skeleton from '@/components/Skeleton';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import PublicSite from './PublicSite';

export default function LiveSite() {
  const { siteSlug, slug } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const envBase = (process.env.NEXT_PUBLIC_BACKEND_URL || '').replace(/\/+$/, '');
    const isLocalhost = typeof window !== 'undefined' && window.location.hostname === 'localhost';
    const base = envBase ? envBase : (isLocalhost ? 'http://localhost:5000' : '');
    fetch(`${base}/api/public/site/${siteSlug}${slug ? `/${slug}` : ''}`)
      .then(async (res) => {
        const body = await res.json();
        // a custom page with slug "404" arrives with status 404 and a page body
        if (!res.ok && !body.page) return setError({ status: res.status, text: body.error });
        setData(body);
      })
      .catch(() => setError({ status: 0, text: 'Could not load the website' }));
  }, [siteSlug, slug]);

  if (error) return (
    <main style={{ minHeight: '100vh', display: 'grid', placeContent: 'center', justifyItems: 'center', gap: 16, padding: 24, textAlign: 'center', background: '#fff', color: '#111827' }}>
      <meta name="robots" content="noindex" />
      <p style={{ fontSize: 'clamp(72px, 20vw, 160px)', fontWeight: 800, lineHeight: 1, color: '#6366f1' }}>{error.status === 404 ? '404' : 'Oops'}</p>
      <h1 style={{ fontSize: 28, fontWeight: 700 }}>{error.status === 404 ? 'Page not found' : 'Something went wrong'}</h1>
      <p style={{ color: '#6b7280' }}>{error.text}</p>
      {slug && <a href={`/${siteSlug}`} style={{ background: '#4f46e5', color: '#fff', padding: '10px 24px', borderRadius: 8 }}>Go to home page</a>}
    </main>
  );
  if (!data) return <Skeleton />;
  return <PublicSite data={{ ...data, base: `/${siteSlug}` }} />;
}
