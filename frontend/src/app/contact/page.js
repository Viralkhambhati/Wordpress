import Link from 'next/link';

const field = 'mt-1.5 block w-full rounded-xl border border-gray-200 bg-slate-50 px-4 py-3 text-sm text-gray-900 outline-none focus:border-[#5048E5] focus:bg-white focus:ring-4 focus:ring-indigo-100';

export default function Contact() {
  return (
    <div className="flex min-h-screen bg-gradient-to-br from-[#C7D2FE] via-[#E9D5FF] to-[#BAE6FD] p-2 sm:p-8">
      <div className="mx-auto flex w-full max-w-[1300px] flex-col rounded-3xl border border-white bg-white/60 p-2 shadow-2xl shadow-indigo-300/40 backdrop-blur sm:p-6">
        <nav className="flex items-center justify-between px-3 pb-5 pt-1">
          <Link href="/" className="text-2xl font-extrabold tracking-tighter text-gray-950">CMS Builder.</Link>
          <Link href="/" className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-800 hover:border-[#5048E5] hover:text-[#5048E5]">Home</Link>
        </nav>

        <main className="flex flex-1 items-center justify-center rounded-3xl bg-white bg-[radial-gradient(ellipse_at_bottom_left,#DDD6FE,transparent_55%),radial-gradient(ellipse_at_bottom_right,#CFFAFE,transparent_55%)] px-4 py-12">
          <div className="w-full max-w-xl overflow-hidden rounded-3xl border border-indigo-100 bg-white shadow-2xl shadow-indigo-200/60">
            <div aria-hidden="true" className="h-1.5 bg-gradient-to-r from-[#5048E5] via-[#A855F7] to-[#38BDF8]" />
            <div className="p-7 sm:p-10">
              <div aria-hidden="true" className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5048E5] to-[#8B5CF6] text-2xl text-white shadow-lg shadow-indigo-300">✉</div>
              <h1 className="mb-7 mt-5 text-center text-3xl font-semibold tracking-tight text-gray-950">Contact Us</h1>
              <form className="space-y-5">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
                  <input id="name" className={field} />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
                  <input id="email" type="email" className={field} />
                </div>
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700">Message</label>
                  <textarea id="message" rows="4" className={field} />
                </div>
                <button className="w-full rounded-xl bg-[#5048E5] py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 hover:bg-[#4038C9]">Send Message</button>
              </form>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}