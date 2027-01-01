const { create: createWebsite, findByUser, findBySlug, update: updateWebsite, remove: removeWebsite } = require('../models/Website');

const PUBLISH_MODES = ['path', 'subdomain'];
const RESERVED = ['wordpress', 'api', 'app', 'www', 'admin', 'builder', 'contact', 'dashboard', 'global-styles', 'header-footer', 'login', 'media', 'navigation', 'pages', 'preview', 'register', 'services', 'settings', 'uploads', 'website'];
const slugify = (name) => {
  const slug = String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'site';
  return RESERVED.includes(slug) ? `${slug}-site` : slug;
};

// Returns an error message, or null when the mode can be saved.
function publishModeError(mode, slug) {
  if (!PUBLISH_MODES.includes(mode)) return 'Publish mode must be "path" or "subdomain"';
  if (mode === 'subdomain' && slug.length > 63) return 'A subdomain can have at most 63 characters, use a shorter slug';
  return null;
}

function settingsOf(w) {
  return {
    id: w.id, name: w.name, slug: w.slug, publishMode: w.publishMode || 'path', status: w.status, logo: w.logo || null,
    favicon: w.favicon || null, description: w.description || '', url: w.url || '',
    globalStyles: w.globalStyles || {}, defaultHeaderId: w.defaultHeaderId || null,
    defaultFooterId: w.defaultFooterId || null, defaultNavId: w.defaultNavId || null,
    createdAt: w.createdAt, updatedAt: w.updatedAt,
  };
}

async function create(req, res) {
  try {
    const { name } = req.body || {};
    if (!name) {
      return res.status(400).json({ error: 'Website name required' });
    }
    let slug = slugify(name);
    let n = 2;
    while (await findBySlug(slug)) slug = `${slugify(name)}-${n++}`;
    const website = await createWebsite({
      userId: req.user.id,
      name,
      slug,
      status: 'draft',
      globalStyles: {},
    });
    res.status(201).json(website.toJSON());
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

async function list(req, res) {
  res.json((await findByUser(req.user.id)).map((w) => w.toJSON()));
}

async function stats(req, res) {
  const list = await findByUser(req.user.id);
  res.json({
    total: list.length,
    draft: list.filter((w) => w.status === 'draft').length,
    published: list.filter((w) => w.status === 'published').length,
  });
}

async function get(req, res) {
  res.json(req.website.toJSON());
}

async function update(req, res) {
  try {
    const { name, slug, status, description, url, logo, favicon, globalStyles } = req.body || {};
    const data = {};
    if (name !== undefined) data.name = name;
    if (slug !== undefined) {
      const next = slugify(slug);
      const existing = await findBySlug(next);
      if (existing && String(existing.id) !== String(req.website.id)) return res.status(409).json({ error: 'This website slug is already in use' });
      data.slug = next;
    }
    if (status !== undefined) data.status = status;
    if (description !== undefined) data.description = description;
    if (url !== undefined) data.url = url;
    if (logo !== undefined) data.logo = logo;
    if (favicon !== undefined) data.favicon = favicon;
    if (globalStyles !== undefined) data.globalStyles = { ...req.website.globalStyles, ...globalStyles };
    res.json((await updateWebsite(req.website.id, data)).toJSON());
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

async function remove(req, res) {
  await removeWebsite(req.website.id);
  res.json({ ok: true });
}

async function settings(req, res) {
  res.json(settingsOf(req.website.toJSON()));
}

async function updateSettings(req, res) {
  try {
    const { name, slug, publishMode, description, url, logo, favicon, globalStyles } = req.body || {};
    const data = {};
    if (name !== undefined) data.name = name;
    if (slug !== undefined) {
      const next = slugify(slug);
      const existing = await findBySlug(next);
      if (existing && String(existing.id) !== String(req.website.id)) return res.status(409).json({ error: 'This website slug is already in use' });
      data.slug = next;
    }
    if (publishMode !== undefined || data.slug !== undefined) {
      const mode = publishMode ?? req.website.publishMode ?? 'path';
      const message = publishModeError(mode, data.slug ?? req.website.slug);
      if (message) return res.status(400).json({ error: message });
      data.publishMode = mode;
    }
    if (description !== undefined) data.description = description;
    if (url !== undefined) data.url = url;
    if (logo !== undefined) data.logo = logo;
    if (favicon !== undefined) data.favicon = favicon;
    if (globalStyles !== undefined) data.globalStyles = { ...req.website.globalStyles, ...globalStyles };
    res.json(settingsOf((await updateWebsite(req.website.id, data)).toJSON()));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

async function globalStyles(req, res) {
  res.json(req.website.globalStyles || {});
}

async function updateGlobalStyles(req, res) {
  const updated = await updateWebsite(req.website.id, { globalStyles: { ...req.website.globalStyles, ...req.body?.globalStyles } });
  res.json({ globalStyles: updated.globalStyles });
}

async function uploadLogo(req, res) {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
    const updated = await updateWebsite(req.website.id, { logo: `/uploads/${req.file.filename}` });
    res.json(settingsOf(updated.toJSON()));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

async function uploadFavicon(req, res) {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
    const updated = await updateWebsite(req.website.id, { favicon: `/uploads/${req.file.filename}` });
    res.json(settingsOf(updated.toJSON()));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

module.exports = { create, list, stats, get, update, remove, settings, updateSettings,
  globalStyles, updateGlobalStyles, uploadLogo, uploadFavicon };
