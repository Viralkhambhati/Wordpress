'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import PublicSite from './PublicSite';

export default function LiveSite() {
  const { siteSlug, slug } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`http://localhost:5000/api/public/site/${siteSlug}${slug ? `/${slug}` : ''}`)
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error);
        setData(body);
      })
      .catch((e) => setError(e.message));
  }, [siteSlug, slug]);

  if (error) return <p className="p-10 text-center text-gray-600">404: {error}</p>;
  if (!data) return <p className="p-10 text-gray-500">Loading...</p>;
  return <PublicSite data={{ ...data, base: `/${siteSlug}` }} />;
}
