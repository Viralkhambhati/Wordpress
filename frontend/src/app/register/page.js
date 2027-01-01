'use client';
import { Sparkles } from 'lucide-react';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

const field = 'w-full rounded-xl border border-gray-200 bg-slate-50 px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#5048E5] focus:bg-white focus:ring-4 focus:ring-indigo-100';
const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5048E5]';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register({ name, email, password });
      router.push('/dashboard');
    } catch (e) {
      setError(e.message);
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-[#C7D2FE] via-[#E9D5FF] to-[#BAE6FD] p-2 sm:p-8">
      <div className="mx-auto flex w-full max-w-[1300px] flex-col rounded-3xl border border-white bg-white/60 p-2 shadow-2xl shadow-indigo-300/40 backdrop-blur sm:p-6">
        <nav className="flex items-center justify-between px-3 pb-5 pt-1">
          <Link href="/" className={`text-2xl font-extrabold tracking-tighter text-gray-950 ${focus}`}>CMS Builder.</Link>
          <div className="flex items-center gap-3">
            <Link href="/" className={`rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-800 hover:border-[#5048E5] hover:text-[#5048E5] ${focus}`}>Home</Link>
            <Link href="/login" className={`rounded-lg bg-[#5048E5] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#4038C9] ${focus}`}>Sign in</Link>
          </div>
        </nav>

        <main className="flex flex-1 items-center justify-center rounded-3xl bg-white bg-[radial-gradient(ellipse_at_bottom_left,#DDD6FE,transparent_55%),radial-gradient(ellipse_at_bottom_right,#CFFAFE,transparent_55%)] px-4 py-12">
          <div className="w-full max-w-md overflow-hidden rounded-3xl border border-indigo-100 bg-white shadow-2xl shadow-indigo-200/60">
            <div aria-hidden="true" className="h-1.5 bg-gradient-to-r from-[#5048E5] via-[#A855F7] to-[#38BDF8]" />
            <div className="p-7 sm:p-10">
              <div
                aria-hidden="true"
                className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5048E5] to-[#8B5CF6] shadow-lg shadow-indigo-300"
              >
                <img
                  src="/favicon.ico"
                  alt=""
                  className="h-8 w-8 object-contain"
                />
              </div>
              <h2 className="mt-5 text-center text-3xl font-semibold tracking-tight text-gray-950">Create account</h2>
              <p className="mb-7 mt-2 text-center text-sm text-gray-500">Start building your website in minutes.</p>
              {error && <div role="alert" className="mb-4 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-gray-700">Name</label>
                  <input id="name" type="text" autoComplete="name" placeholder="Your name" className={field} value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div>
                  <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-gray-700">Email</label>
                  <input id="email" type="email" autoComplete="email" placeholder="you@example.com" className={field} value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div>
                  <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-gray-700">Password</label>
                  <div className="relative">
                    <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Create a password" className={`${field} pr-16`} value={password} onChange={(e) => setPassword(e.target.value)} required />
                    <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'} className={`absolute right-3 top-1/2 -translate-y-1/2 rounded text-xs font-medium text-[#5048E5] ${focus}`}>
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>
                <button type="submit" disabled={submitting} className={`w-full rounded-xl bg-[#5048E5] py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-[#4038C9] disabled:cursor-not-allowed disabled:opacity-60 ${focus}`}>
                  {submitting ? 'Creating account...' : 'Create account'}
                </button>
              </form>
              <p className="mt-7 border-t border-gray-100 pt-5 text-center text-sm text-gray-600">
                Have an account already?{' '}
                <Link href="/login" className={`font-medium text-[#5048E5] hover:underline ${focus}`}>Sign in</Link>
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}