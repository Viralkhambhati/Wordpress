const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { ownedWebsiteParam } = require('../middleware/ownership');
const Website = require('../models/Website');
const Subscriber = require('../models/Subscriber');
const controller = require('../controller/publicController');

router.get('/preview/:websiteId', authenticate, ownedWebsiteParam, controller.previewHome);
router.get('/preview/:websiteId/:slug', authenticate, ownedWebsiteParam, controller.previewSlug);

router.post('/subscribe/:websiteId', async (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Valid email required' });
    if (!await Website.findById(req.params.websiteId)) return res.status(404).json({ error: 'Website not found' });
    await Subscriber.findOrCreate({ where: { websiteId: req.params.websiteId, email } });
    res.json({ ok: true });
});

router.get('/site/:siteSlug', controller.site);
router.get('/site/:siteSlug/:slug', controller.site);

module.exports = router;