const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { ownedWebsiteParam } = require('../middleware/ownership');
const Website = require('../models/Website');
const Subscriber = require('../models/Subscriber');
const ContactMessage = require('../models/ContactMessage');
const { findAllServices } = require('../models/Admin');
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

router.get('/services', async (req, res) => {
    try {
        res.json((await findAllServices()).map((s) => ({ id: s.id, name: s.name, description: s.description, price: s.price })));
    } catch {
        res.status(500).json({ error: 'Could not load services' });
    }
});

router.post('/contact', async (req, res) => {
    const clean = (v, max) => String(v || '').trim().slice(0, max);
    const data = { name: clean(req.body?.name, 100), email: clean(req.body?.email, 200).toLowerCase(), service: clean(req.body?.service, 200), message: clean(req.body?.message, 2000) };
    if (!data.name || !data.message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return res.status(400).json({ error: 'Name, a valid email and a message are required' });
    try {
        await ContactMessage.create(data);
        res.status(201).json({ ok: true });
    } catch {
        res.status(500).json({ error: 'Could not send your message' });
    }
});

router.get('/site/:siteSlug', controller.site);
router.get('/site/:siteSlug/:slug', controller.site);

module.exports = router;