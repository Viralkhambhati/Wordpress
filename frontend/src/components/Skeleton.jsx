const Bar = ({ className }) => <div className={`animate-pulse rounded-lg bg-gray-200 ${className}`} />;

export function SkeletonList({ rows = 3 }) {
  return <div role="status" aria-label="Loading" className="space-y-3 py-3">{Array.from({ length: rows }, (_, i) => <Bar key={i} className="h-14 w-full" />)}</div>;
}

export default function Skeleton() {
  return (
    <div role="status" aria-label="Loading" className="w-full space-y-5 p-6">
      <Bar className="h-10 w-1/3" />
      <Bar className="h-48 w-full" />
      <div className="grid gap-4 sm:grid-cols-3">{[1, 2, 3].map((i) => <Bar key={i} className="h-32" />)}</div>
      <SkeletonList />
    </div>
  );
}
