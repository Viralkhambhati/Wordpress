'use client';

import Skeleton from '@/components/Skeleton';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import PublicSite from './PublicSite';
import { ROOT_DOMAIN, mainUrl, publicApiBase, siteUrl, subdomainOf, usesSubdomain } from '@/lib/site';

export default function LiveSite() {
  const { siteSlug, slug } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const url = `${publicApiBase()}/api/public/site/${siteSlug}${slug ? `/${slug}` : ''}`;
    let status = 'no response';
    fetch(url)
      .then(async (res) => {
        status = `HTTP ${res.status}${res.redirected ? `, redirected to ${res.url}` : ''}`;
        const body = await res.json();
        // a custom page with slug "404" arrives with status 404 and a page body
        if (!res.ok && !body.page) return setError({ status: res.status, text: body.error });
        // send the visitor to the address chosen in Site Settings
        const { website } = body;
        const sub = subdomainOf(window.location.host);
        const path = `${slug ? `/${slug}` : ''}`;
        const rest = window.location.search + window.location.hash;
        if (usesSubdomain(website) && sub !== website.slug) return window.location.replace(siteUrl(website, path) + rest);
        if (ROOT_DOMAIN && sub && !usesSubdomain(website)) return window.location.replace(mainUrl(website, path) + rest);
        setData(body);
      })
      .catch((e) => setError({ status: 0, text: 'Could not load the website', detail: `${url} | ${status} | ${e.message}` }));
  }, [siteSlug, slug]);

  // error and data only exist in the browser, so window is safe to read below
  const home = (error || data) && subdomainOf(window.location.host) ? '/' : `/${siteSlug}`;

  if (error) return (
    <main style={{ minHeight: '100vh', display: 'grid', placeContent: 'center', justifyItems: 'center', gap: 16, padding: 24, textAlign: 'center', background: '#fff', color: '#111827' }}>
      <meta name="robots" content="noindex" />
      <p style={{ fontSize: 'clamp(72px, 20vw, 160px)', fontWeight: 800, lineHeight: 1, color: '#6366f1' }}>{error.status === 404 ? '404' : 'Oops'}</p>
      <h1 style={{ fontSize: 28, fontWeight: 700 }}>{error.status === 404 ? 'Page not found' : 'Something went wrong'}</h1>
      <p style={{ color: '#6b7280' }}>{error.text}</p>
      {error.detail && <p style={{ color: '#6b7280', fontSize: 12, wordBreak: 'break-all' }}>{error.detail}</p>}
      {slug && <a href={home} style={{ background: '#4f46e5', color: '#fff', padding: '10px 24px', borderRadius: 8 }}>Go to home page</a>}
    </main>
  );
  if (!data) return <Skeleton />;
  return <PublicSite data={{ ...data, base: home }} />;
}
