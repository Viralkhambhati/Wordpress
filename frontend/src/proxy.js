import { NextResponse } from 'next/server';
import { subdomainOf } from '@/lib/site';

// my-shop.example.com/about is served by the /my-shop/about route (URL stays the same).
export function proxy(request) {
  // x-site-host is sent by the Cloudflare Worker, which has to call Vercel by its own hostname
  const host = request.headers.get('x-site-host')
    || request.headers.get('x-forwarded-host')
    || request.headers.get('host');
  const name = subdomainOf(host);
  if (!name) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = `/${name}${url.pathname === '/' ? '' : url.pathname}`;
  return NextResponse.rewrite(url);
}

// skip Next internals, backend routes and files such as favicon.ico
export const config = {
  matcher: ['/((?!_next/|api/|uploads/|.*\\..*).*)'],
};
