const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { create, findById, findByWebsite, findBySlug, findByWebsiteAndSlug, findAll, update, remove, setHomepage, getHomepage } = require('../models/Page');
const { findById: findWebsiteById } = require('../models/Website');

function slugify(name) { return String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'page'; }

function ownership(req, res, next) {
  const page = findById(req.params.id);
  if (!page) return res.status(404).json({ error: 'Page not found' });
  const website = findWebsiteById(page.websiteId);
  if (!website || (website.userId !== req.user.id && req.user.role !== 'admin')) return res.status(403).json({ error: 'Forbidden' });
  req.page = page;
  req.website = website;
  next();
}

router.post('/', authenticate, (req, res) => {
  try {
    const { websiteId, title } = req.body || {};
    if (!websiteId || !title) return res.status(400).json({ error: 'websiteId and title required' });
    const website = findWebsiteById(websiteId);
    if (!website || website.userId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    const slug = slugify(title);
    const page = create({ websiteId, title, slug, status: 'draft', isHomepage: false, layout: { elements: [] }, header: null, footer: null, globalStyles: {} });
    res.status(201).json(page);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/', authenticate, (req, res) => {
  const { websiteId } = req.query;
  if (!websiteId) return res.status(400).json({ error: 'websiteId required' });
  const website = findWebsiteById(websiteId);
  if (!website || website.userId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
  res.json(findByWebsite(websiteId));
});

router.get('/:id', authenticate, ownership, (req, res) => res.json(req.page));

router.put('/:id', authenticate, ownership, (req, res) => {
  const { title, slug, status, layout, header, footer, globalStyles, isHomepage } = req.body || {};
  const data = {};
  if (title !== undefined) data.title = title;
  if (slug !== undefined) data.slug = slug;
  if (status !== undefined) data.status = status;
  if (layout !== undefined) data.layout = layout;
  if (header !== undefined) data.header = header;
  if (footer !== undefined) data.footer = footer;
  if (globalStyles !== undefined) data.globalStyles = globalStyles;
  if (isHomepage !== undefined) {
    if (isHomepage) setHomepage(req.page.websiteId, req.page.id);
    else data.isHomepage = false;
  }
  const updated = update(req.params.id, data);
  res.json(updated);
});

router.delete('/:id', authenticate, ownership, (req, res) => {
  remove(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
