import Skeleton from '@/components/Skeleton';
import { Suspense } from 'react';
import LiveSite from '@/components/LiveSite';

export default function Page() {
  return <Suspense fallback={<Skeleton />}><LiveSite /></Suspense>;
}
