const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { create, findById, findByUser, findBySlug, findAll, update, remove, count } = require('../models/Website');
const { findById: findUserById } = require('../models/User');

function slugify(name) { return String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'site'; }

router.post('/', authenticate, (req, res) => {
  try {
    const { name } = req.body || {};
    if (!name) return res.status(400).json({ error: 'Website name required' });
    const slug = slugify(name);
    const website = create({ userId: req.user.id, name, slug, status: 'draft' });
    res.status(201).json(website);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/', authenticate, (req, res) => {
  res.json(findByUser(req.user.id));
});

router.get('/:id', authenticate, (req, res) => {
  const w = findById(req.params.id);
  if (!w) return res.status(404).json({ error: 'Website not found' });
  if (w.userId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  res.json(w);
});

router.put('/:id', authenticate, (req, res) => {
  const w = findById(req.params.id);
  if (!w) return res.status(404).json({ error: 'Website not found' });
  if (w.userId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  const updated = update(req.params.id, req.body || {});
  res.json(updated);
});

router.delete('/:id', authenticate, (req, res) => {
  const w = findById(req.params.id);
  if (!w) return res.status(404).json({ error: 'Website not found' });
  if (w.userId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  remove(req.params.id);
  res.json({ ok: true });
});

router.get('/stats', authenticate, (req, res) => {
  const list = findByUser(req.user.id);
  res.json({ total: list.length, draft: list.filter((w) => w.status === 'draft').length, published: list.filter((w) => w.status === 'published').length });
});

module.exports = router;
