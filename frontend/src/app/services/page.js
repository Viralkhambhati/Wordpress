import Link from 'next/link';

const plans = [
  { name: 'Starter', price: '$9/mo', desc: '1 website, 5 pages, 1GB storage', icon: '✦' },
  { name: 'Pro', price: '$19/mo', desc: '5 websites, 20 pages, 10GB storage', icon: '⚡', featured: true },
  { name: 'Business', price: '$49/mo', desc: 'Unlimited websites, pages, 50GB storage', icon: '◆' },
];

export default function Services() {
  return (
    <div className="flex min-h-screen bg-white p-2 sm:p-8">
      <div className="mx-auto flex w-full max-w-[1300px] flex-col rounded-xl border border-black bg-white p-5 sm:p-6">
        <nav className="flex items-center justify-between px-3 pb-5 pt-1">
          <Link href="/" className="text-2xl font-extrabold tracking-tighter text-black">CMS Builder.</Link>
          <Link href="/" className="rounded-lg border border-black bg-white px-4 py-2.5 text-sm font-medium text-black hover:border-black hover:text-black">Home</Link>
        </nav>

        <main className="flex flex-1 flex-col justify-center rounded-xl bg-white px-4 py-12">
          <h1 className="text-center text-4xl font-semibold tracking-tight text-black">Services &amp; Pricing</h1>
          <div className="mx-auto mt-10 grid w-full max-w-4xl gap-6 md:grid-cols-3">
            {plans.map((p) => (
              <div key={p.name} className={`rounded-xl p-7 shadow-sm border border-black transition hover:-translate-y-1 ${p.featured ? 'bg-black text-white' : 'bg-white text-black'}`}>
                <span aria-hidden="true" className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl ${p.featured ? 'bg-white text-black' : 'bg-gray-100 text-black'}`}>{p.icon}</span>
                <h3 className="mt-5 text-xl font-bold">{p.name}</h3>
                <p className={`mt-2 text-3xl font-bold ${p.featured ? 'text-white' : 'text-black'}`}>{p.price}</p>
                <p className={`mt-3 text-sm ${p.featured ? 'text-gray-300' : 'text-gray-600'}`}>{p.desc}</p>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
