import Link from 'next/link';

const item = 'rounded-lg border border-black px-4 py-2 text-sm font-medium';

export default function SiteNav({ current }) {
  return (
    <nav className="flex flex-wrap items-center justify-between gap-3 border-b border-black px-5 py-4 sm:px-10">
      <Link href="/" className="text-2xl font-extrabold tracking-tighter">CMS Builder.</Link>
      <div className="flex gap-2">
        {[['/', 'Home'], ['/services', 'Services'], ['/contact', 'Contact']].map(([href, label]) => (
          <Link key={href} href={href} aria-current={current === href ? 'page' : undefined} className={`${item} ${current === href ? 'bg-black text-white' : 'bg-white text-black hover:bg-black hover:text-white'}`}>{label}</Link>
        ))}
      </div>
    </nav>
  );
}
