// Main domain used for subdomain sites, e.g. "example.com" (local: "localhost:3000").
// "next dev" uses localhost:3000 by itself. Empty (live) = subdomain publishing is switched off.
const devDomain = process.env.NODE_ENV === 'development' ? 'localhost:3000' : '';

export const ROOT_DOMAIN = (process.env.NEXT_PUBLIC_ROOT_DOMAIN || devDomain)
  .trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/+$/, '');

// Host of the builder itself when it sits under ROOT_DOMAIN, e.g. "wordpress.example.com".
const APP_HOST = (process.env.NEXT_PUBLIC_APP_HOST || '')
  .trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/+$/, '');

const protocol = ROOT_DOMAIN.startsWith('localhost') ? 'http' : 'https';

// "my-shop.example.com" -> "my-shop"; the main domain, the builder host and "www" -> null
export function subdomainOf(host) {
  const value = String(host || '').toLowerCase();
  if (!ROOT_DOMAIN || value === APP_HOST || !value.endsWith(`.${ROOT_DOMAIN}`)) return null;
  const name = value.slice(0, -(ROOT_DOMAIN.length + 1));
  return name && name !== 'www' && !name.includes('.') ? name : null;
}

export const usesSubdomain = (website) => !!ROOT_DOMAIN && website?.publishMode === 'subdomain';

// Public address of a published site. `path` is '' or '/page-slug'.
export function siteUrl(website, path = '') {
  if (usesSubdomain(website)) return `${protocol}://${website.slug}.${ROOT_DOMAIN}${path}`;
  return `/${website.slug}${path}`;
}

// Address on the main domain, used to leave a subdomain when the site is in path mode.
export const mainUrl = (website, path = '') => `${protocol}://${APP_HOST || ROOT_DOMAIN}/${website.slug}${path}`;

// Backend origin for the public (visitor) requests.
export function publicApiBase() {
  const envBase = (process.env.NEXT_PUBLIC_BACKEND_URL || '').replace(/\/+$/, '');
  if (typeof window === 'undefined') return envBase;
  const { hostname, host } = window.location;
  const local = hostname === 'localhost' || hostname.endsWith('.localhost');
  // on a live subdomain stay same-origin, vercel.json sends /api to the backend
  if (subdomainOf(host) && !local) return '';
  return envBase || (local ? 'http://localhost:5000' : '');
}
