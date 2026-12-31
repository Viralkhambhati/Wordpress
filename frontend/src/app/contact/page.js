import Link from 'next/link';

const field = 'mt-1.5 block w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900';

export default function Contact() {
  return (
    <div className="flex min-h-screen bg-white p-2 sm:p-8">
      <div className="mx-auto flex w-full max-w-[1300px] flex-col rounded-xl border border-black bg-white p-5 sm:p-6">
        <nav className="flex items-center justify-between px-3 pb-5 pt-1">
          <Link href="/" className="text-2xl font-extrabold tracking-tighter text-gray-950">CMS Builder.</Link>
          <Link href="/" className="rounded-lg border border-black bg-white px-4 py-2.5 text-sm font-medium text-black hover:border-black hover:text-black">Home</Link>
        </nav>

        <main className="flex flex-1 items-center justify-center rounded-xl bg-white px-4 py-12">
          <div className="w-full max-w-xl overflow-hidden rounded-xl border border-black bg-white p-7 sm:p-10">
            <div aria-hidden="true" className="h-1.5 bg-black" />
            <div className="p-7 sm:p-10">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-xl text-black">✉</div>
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
                <button className="w-full rounded-lg bg-black py-3.5 text-sm font-semibold text-white hover:bg-gray-700">Send Message</button>
              </form>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}