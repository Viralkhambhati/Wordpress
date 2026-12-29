import Link from 'next/link';

const plans = [
  { name: 'Starter', price: '$9/mo', desc: '1 website, 5 pages, 1GB storage', icon: '✦' },
  { name: 'Pro', price: '$19/mo', desc: '5 websites, 20 pages, 10GB storage', icon: '⚡', featured: true },
  { name: 'Business', price: '$49/mo', desc: 'Unlimited websites, pages, 50GB storage', icon: '◆' },
];

export default function Services() {
  return (
    <div className="flex min-h-screen bg-gradient-to-br from-[#C7D2FE] via-[#E9D5FF] to-[#BAE6FD] p-2 sm:p-8">
      <div className="mx-auto flex w-full max-w-[1300px] flex-col rounded-3xl border border-white bg-white/60 p-2 shadow-2xl shadow-indigo-300/40 backdrop-blur sm:p-6">
        <nav className="flex items-center justify-between px-3 pb-5 pt-1">
          <Link href="/" className="text-2xl font-extrabold tracking-tighter text-gray-950">CMS Builder.</Link>
          <Link href="/" className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-800 hover:border-[#5048E5] hover:text-[#5048E5]">Home</Link>
        </nav>

        <main className="flex flex-1 flex-col justify-center rounded-3xl bg-white bg-[radial-gradient(ellipse_at_bottom_left,#DDD6FE,transparent_55%),radial-gradient(ellipse_at_bottom_right,#CFFAFE,transparent_55%)] px-4 py-12">
          <h1 className="text-center text-4xl font-semibold tracking-tight text-gray-950">Services &amp; Pricing</h1>
          <div className="mx-auto mt-10 grid w-full max-w-4xl gap-6 md:grid-cols-3">
            {plans.map((p) => (
              <div key={p.name} className={`rounded-3xl p-7 shadow-xl transition hover:-translate-y-1 motion-reduce:transform-none ${p.featured ? 'bg-gradient-to-br from-[#5048E5] to-[#8B5CF6] text-white shadow-indigo-300 md:scale-105' : 'border border-indigo-100 bg-white text-gray-900 shadow-indigo-100'}`}>
                <span aria-hidden="true" className={`flex h-12 w-12 items-center justify-center rounded-2xl text-xl ${p.featured ? 'bg-white/20' : 'bg-indigo-100 text-[#5048E5]'}`}>{p.icon}</span>
                <h3 className="mt-5 text-xl font-bold">{p.name}</h3>
                <p className={`mt-2 text-3xl font-bold ${p.featured ? '' : 'text-[#5048E5]'}`}>{p.price}</p>
                <p className={`mt-3 text-sm ${p.featured ? 'text-indigo-50' : 'text-gray-600'}`}>{p.desc}</p>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}