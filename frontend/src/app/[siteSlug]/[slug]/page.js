import { Suspense } from 'react';
import LiveSite from '@/components/LiveSite';

export default function Page() {
  return <Suspense fallback={<p className="p-10">Loading...</p>}><LiveSite /></Suspense>;
}
