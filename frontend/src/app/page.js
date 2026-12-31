'use client';
import { Table2, PanelTop, Link as LinkIcon, Badge, ListOrdered, Pilcrow, Monitor, Tablet, Smartphone, Undo2, Redo2, Columns2, Copy, Sparkles, Plus } from 'lucide-react';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5048E5]';
const navLink = `text-sm text-gray-600 hover:text-gray-900 ${focus}`;
const primary = `inline-flex items-center justify-center rounded-lg bg-[#5048E5] font-medium text-white hover:bg-[#4038C9] ${focus}`;
const tool = 'flex h-8 min-w-8 items-center justify-center rounded-md border border-gray-200 px-2 text-xs text-gray-600';
const elements = [['Table', <Table2 size={18} />], ['Page Header', <PanelTop size={18} />], ['Link', <LinkIcon size={18} />], ['Badge', <Badge size={18} />], ['Ordered list', <ListOrdered size={18} />], ['Paragraph', <Pilcrow size={18} />]];

function Cursor({ name, className }) {
  return (
    <span className={`absolute hidden rounded-full px-4 py-1.5 text-sm shadow-lg md:block ${className}`}>
      {name}
    </span>
  );
}

function EditorPreview() {
  return (
    <div aria-hidden="true" className="relative mx-auto mt-10 w-full max-w-[940px] select-none text-left">
      <div className="h-[460px] overflow-hidden rounded-t-2xl border-4 border-b-0 border-slate-100 bg-white shadow-xl shadow-indigo-100 [mask-image:linear-gradient(to_bottom,black_72%,transparent)]">
        <div className="flex h-12 items-center justify-between border-b border-gray-100 px-4">
          <div className="flex items-center gap-4">
            <span className="text-2xl font-black text-gray-900">C</span>
            <div className="leading-tight">
              <p className="text-xs font-medium text-gray-900">My Web Project</p>
              <p className="text-[10px] text-gray-400">Standard workspace</p>
            </div>
          </div>
          <div className="hidden gap-1.5 md:flex">
            <span className={tool}><Monitor size={14} /></span>
            <span className={`${tool} bg-gray-900 !text-white`}><Tablet size={14} /></span>
            <span className={tool}><Smartphone size={14} /></span>
          </div>
          <div className="flex gap-1.5">
            <span className={`${tool} hidden sm:flex`}><Undo2 size={14} /></span>
            <span className={`${tool} hidden sm:flex`}><Redo2 size={14} /></span>
            <span className={tool}>Save</span>
            <span className={`${tool} border-[#5048E5] bg-[#5048E5] !text-white`}>Publish</span>
          </div>
        </div>
        <div className="flex h-full">
          <div className="hidden w-12 shrink-0 flex-col items-center gap-4 border-r border-gray-100 pt-3 text-gray-500 sm:flex">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-50 text-[#5048E5]"><Plus size={14} /></span>
            <span><Columns2 size={14} /></span>
            <span><Copy size={14} /></span>
            <span className="text-xs">{'<>'}</span>
          </div>
          <div className="hidden w-32 shrink-0 border-r border-gray-100 p-2 sm:block">
            <p className="py-1 text-xs font-medium text-gray-900">Add Elements</p>
            <p className="my-2 rounded bg-slate-50 px-2 py-1.5 text-[10px] text-gray-400">Search...</p>
            <div className="grid grid-cols-2 gap-2">
              {elements.map(([label, icon]) => (
                <div key={label} className="text-center">
                  <div className="flex h-10 items-center justify-center rounded bg-slate-50 text-[#5048E5]">{icon}</div>
                  <span className="text-[9px] text-gray-500">{label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex-1 px-6 py-4 sm:px-10">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-gray-900">Growth<span className="text-blue-500">′</span></span>
              <div className="flex items-center gap-4 text-[10px] text-gray-700">
                <span>Features</span>
                <span>About us</span>
                <span>Blog</span>
                <span className="rounded bg-slate-100 px-3 py-1.5">Log in</span>
              </div>
            </div>
            <p className="mt-10 max-w-md text-2xl font-semibold leading-tight text-gray-900 sm:text-3xl">A powerful solution to grow your startup. Fast!</p>
            <p className="mt-3 max-w-xs text-[11px] text-gray-500">Organise, collaborate, and track progress with one simple tool.</p>
            <div className="mt-4 flex gap-2 text-[11px]">
              <span className="rounded-md bg-blue-500 px-4 py-2 text-white">Get started</span>
              <span className="rounded-md bg-slate-100 px-4 py-2 text-gray-800">Book a demo</span>
            </div>
            <div className="mt-6 flex gap-3">
              <div className="h-36 flex-1 rounded-xl border border-gray-100 p-4">
                <p className="text-xs font-semibold text-gray-800">Team<br />Capodopera</p>
                <p className="mt-4 w-32 rounded bg-lime-100 px-2 py-1 text-[9px] text-gray-600">Research pricing</p>
              </div>
              <svg viewBox="0 0 200 140" className="h-36 rounded-xl bg-gray-950">
                <path d="M30 20V140M70 20V140M110 20V140M150 20V140" stroke="#374151" />
                <path d="M0 125C60 115 80 60 200 45" fill="none" stroke="#E5E7EB" strokeWidth="2" />
                <circle cx="110" cy="70" r="4" fill="#fff" />
                <rect x="88" y="42" width="46" height="18" rx="3" fill="#fff" />
                <text x="94" y="54" fontSize="8" fill="#111827">$120 / 3</text>
              </svg>
              <div className="hidden h-36 w-24 items-end justify-center overflow-hidden rounded-xl bg-slate-100 md:flex">
                <svg viewBox="0 0 100 130" className="w-full">
                  <circle cx="50" cy="50" r="24" fill="#FBBF8F" />
                  <path d="M24 56C18 8 82 8 76 56L70 40C56 40 44 34 38 28Z" fill="#92400E" />
                  <path d="M10 130C14 70 86 70 90 130Z" fill="#CBD5E1" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Cursor name="Drag" className="-left-12 top-32 bg-lime-200 text-gray-900" />
      <Cursor name="Drop" className="-right-8 bottom-24 bg-[#6366F1] text-white" />
    </div>
  );
}

export default function Home() {
  const { isAuthenticated, logout } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await logout();
    router.push('/');
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-[#C7D2FE] via-[#E9D5FF] to-[#BAE6FD] p-2 sm:p-8">
      <div className="mx-auto flex w-full max-w-[1300px] flex-col rounded-3xl border border-white bg-white/60 p-2 shadow-2xl shadow-indigo-300/40 backdrop-blur sm:p-6">
        <nav className="flex flex-wrap items-center justify-between gap-4 px-3 pb-5 pt-1">
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/" className={`text-2xl font-extrabold tracking-tighter text-gray-950 ${focus}`}>CMS Builder.</Link>
            <span aria-hidden="true" className="hidden h-9 w-px bg-gray-200 sm:block" />
            <Link href="/services" className={navLink}>Services</Link>
            <Link href="/contact" className={navLink}>Contact</Link>
          </div>
          <div className="flex items-center gap-5">
            {isAuthenticated ? (
              <>
                <Link href="/dashboard" className={navLink}>Dashboard</Link>
                <button type="button" onClick={handleSignOut} className={navLink}>Sign out</button>
              </>
            ) : (
              <>
                <Link href="/login" className={navLink}>Sign in</Link>
                <Link href="/register" className={`${primary} px-4 py-2.5 text-sm`}>Sign up</Link>
              </>
            )}
          </div>
        </nav>

        <main className="flex flex-1 flex-col items-center overflow-hidden rounded-3xl bg-white bg-[radial-gradient(ellipse_at_bottom_left,#DDD6FE,transparent_55%),radial-gradient(ellipse_at_bottom_right,#CFFAFE,transparent_55%)] px-4 pt-11 text-center">
          <p className="rounded-md bg-indigo-100 px-3 py-1.5 text-sm text-indigo-700">Create a simple site</p>
          <h1 className="mt-6 max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-gray-950 sm:text-[52px]">
            Build{' '}
            <span aria-hidden="true" className="relative mx-1 inline-block h-9 w-11 rounded-lg border-4 border-[#5048E5] align-middle">
              <span className="absolute -right-4 -top-5 bg-white text-2xl leading-none text-[#5048E5]"><Sparkles size={14} /></span>
            </span>{' '}
            your website{' '}
            <span className="inline-block rounded-xl border-2 border-[#5048E5] bg-[#BFCBFF] px-5">in minutes</span>
          </h1>
          <p className="mt-5 max-w-xl text-base text-gray-600">Drag-and-drop CMS for small businesses. No code required.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/register" className={`${primary} px-5 py-3 text-sm`}>Get Started</Link>
            <Link href="/services" className={`rounded-lg border border-gray-200 bg-white px-5 py-3 text-sm font-medium text-gray-800 hover:border-gray-400 ${focus}`}>View Pricing</Link>
          </div>
          <EditorPreview />
        </main>
      </div>
    </div>
  );
}