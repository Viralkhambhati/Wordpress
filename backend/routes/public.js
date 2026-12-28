const express = require('express');
const router = express.Router();
const { findById: findWebsiteById } = require('../models/Website');
const { findByWebsiteAndSlug, getHomepage } = require('../models/Page');

router.get('/preview/:websiteId', async (req, res) => {
  const website = findWebsiteById(req.params.websiteId);
  if (!website) return res.status(404).json({ error: 'Website not found' });
  const page = getHomepage(website.id);
  if (!page) return res.status(404).json({ error: 'No homepage found' });
  res.json({ website, page });
});

router.get('/preview/:websiteId/:slug', async (req, res) => {
  const website = findWebsiteById(req.params.websiteId);
  if (!website) return res.status(404).json({ error: 'Website not found' });
  const page = findByWebsiteAndSlug(website.id, req.params.slug);
  if (!page) return res.status(404).json({ error: 'Page not found' });
  res.json({ website, page });
});

module.exports = router;
