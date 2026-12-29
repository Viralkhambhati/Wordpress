const { create: createWebsite, findByUser, findBySlug, update: updateWebsite, remove: removeWebsite } = require('../models/Website');

const slugify = (name) => String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'site';

function settingsOf(w) {
  return {
    id: w.id, name: w.name, slug: w.slug, status: w.status, logo: w.logo || null,
    favicon: w.favicon || null, description: w.description || '', url: w.url || '',
    globalStyles: w.globalStyles || {}, defaultHeaderId: w.defaultHeaderId || null,
    defaultFooterId: w.defaultFooterId || null, defaultNavId: w.defaultNavId || null,
    createdAt: w.createdAt, updatedAt: w.updatedAt,
  };
}

function create(req, res) {
  try {
    const { name } = req.body || {};
    if (!name) {
      return res.status(400).json({ error: 'Website name required' });
    }
    let slug = slugify(name);
    let n = 2;
    while (findBySlug(slug)) slug = `${slugify(name)}-${n++}`;
    const website = createWebsite({
      userId: req.user.id,
      name,
      slug,
      status: 'draft',
      globalStyles: {},
    });
    res.status(201).json(website);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

function list(req, res) {
  res.json(findByUser(req.user.id));
}

function stats(req, res) {
  const list = findByUser(req.user.id);
  res.json({
    total: list.length,
    draft: list.filter((w) => w.status === 'draft').length,
    published: list.filter((w) => w.status === 'published').length,
  });
}

function get(req, res) {
  res.json(req.website);
}

function update(req, res) {
  try {
    const { name, slug, status, description, url, logo, favicon, globalStyles } = req.body || {};
    const data = {};
    if (name !== undefined) data.name = name;
    if (slug !== undefined) {
      const next = slugify(slug);
      if (findBySlug(next) && String(findBySlug(next).id) !== String(req.website.id)) return res.status(409).json({ error: 'This website slug is already in use' });
      data.slug = next;
    }
    if (status !== undefined) data.status = status;
    if (description !== undefined) data.description = description;
    if (url !== undefined) data.url = url;
    if (logo !== undefined) data.logo = logo;
    if (favicon !== undefined) data.favicon = favicon;
    if (globalStyles !== undefined) data.globalStyles = globalStyles;
    res.json(updateWebsite(req.website.id, data));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

function remove(req, res) {
  removeWebsite(req.website.id);
  res.json({ ok: true });
}

function settings(req, res) {
  res.json(settingsOf(req.website));
}

function updateSettings(req, res) {
  try {
    const { name, slug, description, url, logo, favicon, globalStyles } = req.body || {};
    const data = {};
    if (name !== undefined) data.name = name;
    if (slug !== undefined) {
      const next = slugify(slug);
      const existing = findBySlug(next);
      if (existing && String(existing.id) !== String(req.website.id)) return res.status(409).json({ error: 'This website slug is already in use' });
      data.slug = next;
    }
    if (description !== undefined) data.description = description;
    if (url !== undefined) data.url = url;
    if (logo !== undefined) data.logo = logo;
    if (favicon !== undefined) data.favicon = favicon;
    if (globalStyles !== undefined) data.globalStyles = globalStyles;
    res.json(settingsOf(updateWebsite(req.website.id, data)));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

function globalStyles(req, res) {
  res.json(req.website.globalStyles || {});
}

function updateGlobalStyles(req, res) {
  res.json({ globalStyles: updateWebsite(req.website.id, { globalStyles: req.body?.globalStyles || {} }).globalStyles });
}

function uploadLogo(req, res) {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
    res.json(settingsOf(updateWebsite(req.website.id, { logo: `/uploads/${req.file.filename}` })));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

function uploadFavicon(req, res) {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
    res.json(settingsOf(updateWebsite(req.website.id, { favicon: `/uploads/${req.file.filename}` })));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

module.exports = {
  create, list, stats, get, update, remove, settings, updateSettings,
  globalStyles, updateGlobalStyles, uploadLogo, uploadFavicon,
};