const router = require('express').Router();
const Submission = require('../models/Submission');
const { findById } = require('../models/Page');
const { authenticate } = require('../middleware/auth');
const { ownedWebsiteParam } = require('../middleware/ownership');

router.post('/', async (req, res) => {
  try {
    const { pageId, form, data } = req.body || {};
    if (!pageId || !data || JSON.stringify(data).length > 10000) return res.status(400).json({ error: 'Invalid submission' });
    const page = await findById(pageId);
    if (!page) return res.status(404).json({ error: 'Page not found' });
    await Submission.create({ pageId, websiteId: page.websiteId, form: String(form || 'Form').slice(0, 100), data });
    res.status(201).json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Could not save' });
  }
});

router.get('/:websiteId', authenticate, ownedWebsiteParam, async (req, res) => {
  res.json(await Submission.findAll({ where: { websiteId: req.website.id }, order: [['createdAt', 'DESC']] }));
});

module.exports = router;
