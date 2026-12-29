'use client';

import { Suspense, useEffect, useState } from 'react';
import { notFound, useParams } from 'next/navigation';
import PublicSite from '@/components/PublicSite';
import { api } from '@/lib/api';


function Preview({ websiteId, slug }) {
  const [data, setData] = useState(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let alive = true;
    api.public.preview(websiteId, slug || undefined)
      .then((d) => { if (alive) setData(d); })
      .catch(() => { if (alive) setMissing(true); });
    return () => { alive = false; };
  }, [websiteId, slug]);

  if (missing) return notFound();
  if (!data) return <div className="p-8 text-sm text-gray-500">Loading website...</div>;
  return <PublicSite data={data} />;
}

export default function PreviewPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-gray-500">Loading...</div>}>
      <PreviewPageContent />
    </Suspense>
  );
}

function PreviewPageContent() {
  const params = useParams();
  return <Preview websiteId={params.websiteId} slug={null} />;
}