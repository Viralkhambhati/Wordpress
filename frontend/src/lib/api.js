const envBase = (process.env.NEXT_PUBLIC_BACKEND_URL || '').replace(/\/+$/, '');
const isLocalhost = typeof window !== 'undefined' && window.location.hostname === 'localhost';
const BASE_URL = envBase ? `${envBase}/api` : (isLocalhost ? 'http://localhost:5000/api' : '/api');

async function request(path, options = {}) {
  const headers = { ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }), ...options.headers };
  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers, credentials: 'include' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Request failed');
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  auth: {
    register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    logout: () => request('/auth/logout', { method: 'POST' }),
    me: () => request('/auth/me'),
  },
  websites: {
    list: () => request('/websites'),
    create: (body) => request('/websites', { method: 'POST', body: JSON.stringify(body) }),
    get: (id) => request(`/websites/${id}`),
    update: (id, body) => request(`/websites/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    remove: (id) => request(`/websites/${id}`, { method: 'DELETE' }),
    stats: () => request('/websites/stats'),
    settings: (id) => request(`/websites/${id}/settings`),
    updateSettings: (id, body) => request(`/websites/${id}/settings`, { method: 'PUT', body: JSON.stringify(body) }),
    globalStyles: (id) => request(`/websites/${id}/global-styles`),
    updateGlobalStyles: (id, globalStyles) => request(`/websites/${id}/global-styles`, { method: 'PUT', body: JSON.stringify({ globalStyles }) }),
    uploadLogo: (id, formData) => request(`/websites/${id}/logo`, { method: 'POST', body: formData }),
    uploadFavicon: (id, formData) => request(`/websites/${id}/favicon`, { method: 'POST', body: formData }),
  },
  pages: {
    list: (websiteId) => request(`/pages?websiteId=${websiteId}`),
    create: (body) => request('/pages', { method: 'POST', body: JSON.stringify(body) }),
    get: (id) => request(`/pages/${id}`),
    update: (id, body) => request(`/pages/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    remove: (id) => request(`/pages/${id}`, { method: 'DELETE' }),
    duplicate: (id) => request(`/pages/${id}/duplicate`, { method: 'POST' }),
  },
  media: {
    list: (websiteId) => request(`/media?websiteId=${websiteId}`),
    upload: (formData) => request('/media', { method: 'POST', body: formData }),
    update: (id, body) => request(`/media/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    remove: (id) => request(`/media/${id}`, { method: 'DELETE' }),
  },
  navigation: {
    list: (websiteId) => request(`/websites/${websiteId}/navigation`),
    create: (websiteId, body) => request(`/websites/${websiteId}/navigation`, { method: 'POST', body: JSON.stringify(body) }),
    update: (websiteId, menuId, body) => request(`/websites/${websiteId}/navigation/${menuId}`, { method: 'PUT', body: JSON.stringify(body) }),
    get: (websiteId, menuId) => request(`/websites/${websiteId}/navigation/${menuId}`),
    remove: (websiteId, menuId) => request(`/websites/${websiteId}/navigation/${menuId}`, { method: 'DELETE' }),
    replaceItems: (websiteId, menuId, items) => request(`/websites/${websiteId}/navigation/${menuId}/items`, { method: 'PUT', body: JSON.stringify({ items }) }),
    addItem: (websiteId, menuId, item) => request(`/websites/${websiteId}/navigation/${menuId}/items`, { method: 'POST', body: JSON.stringify(item) }),
    updateItem: (websiteId, menuId, itemId, body) => request(`/websites/${websiteId}/navigation/${menuId}/items/${itemId}`, { method: 'PUT', body: JSON.stringify(body) }),
    removeItem: (websiteId, menuId, itemId) => request(`/websites/${websiteId}/navigation/${menuId}/items/${itemId}`, { method: 'DELETE' }),
    setDefault: (websiteId, menuId) => request(`/websites/${websiteId}/navigation/${menuId}/default`, { method: 'POST' }),
  },
  layouts: {
    all: (websiteId) => request(`/websites/${websiteId}/layouts`),
    headers: (websiteId) => request(`/websites/${websiteId}/headers`),
    createHeader: (websiteId, body) => request(`/websites/${websiteId}/headers`, { method: 'POST', body: JSON.stringify(body) }),
    updateHeader: (websiteId, id, body) => request(`/websites/${websiteId}/headers/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    removeHeader: (websiteId, id) => request(`/websites/${websiteId}/headers/${id}`, { method: 'DELETE' }),
    setDefaultHeader: (websiteId, id) => request(`/websites/${websiteId}/headers/${id}/default`, { method: 'POST' }),
    footers: (websiteId) => request(`/websites/${websiteId}/footers`),
    createFooter: (websiteId, body) => request(`/websites/${websiteId}/footers`, { method: 'POST', body: JSON.stringify(body) }),
    updateFooter: (websiteId, id, body) => request(`/websites/${websiteId}/footers/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    removeFooter: (websiteId, id) => request(`/websites/${websiteId}/footers/${id}`, { method: 'DELETE' }),
    setDefaultFooter: (websiteId, id) => request(`/websites/${websiteId}/footers/${id}/default`, { method: 'POST' }),
  },
  admin: {
    stats: () => request('/admin/stats'),
    users: () => request('/admin/users'),
    removeUser: (id) => request(`/admin/users/${id}`, { method: 'DELETE' }),
    subscribers: () => request('/admin/subscribers'),
    messages: () => request('/admin/messages'),
    services: () => request('/admin/services'),
    createService: (body) => request('/admin/services', { method: 'POST', body: JSON.stringify(body) }),
    updateService: (id, body) => request(`/admin/services/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    removeService: (id) => request(`/admin/services/${id}`, { method: 'DELETE' }),
    templates: () => request('/admin/templates'),
    createTemplate: (body) => request('/admin/templates', { method: 'POST', body: JSON.stringify(body) }),
    updateTemplate: (id, body) => request(`/admin/templates/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    removeTemplate: (id) => request(`/admin/templates/${id}`, { method: 'DELETE' }),
  },
  public: {
    services: () => request('/public/services'),
    contact: (body) => request('/public/contact', { method: 'POST', body: JSON.stringify(body) }),
    preview: (websiteId, slug) => request(`/public/preview/${websiteId}${slug ? `/${slug}` : ''}`),
  },
};