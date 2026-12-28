const express = require('express');
const router = express.Router();
const { authenticate, requireRole } = require('../middleware/auth');
const { findAll: findAllUsers, remove: removeUser } = require('../models/User');
const { findAll: findAllWebsites } = require('../models/Website');
const { findAll: findAllPages } = require('../models/Page');
const { findAll: findAllMedia } = require('../models/Media');
const { createTemplate, findAllTemplates, updateTemplate, removeTemplate } = require('../models/Admin');
const { createService, findAllServices, updateService, removeService } = require('../models/Admin');

router.get('/stats', authenticate, requireRole('admin'), (_req, res) => {
  res.json({ users: findAllUsers().length, websites: findAllWebsites().length, pages: findAllPages().length, media: findAllMedia().length });
});

router.get('/users', authenticate, requireRole('admin'), (_req, res) => res.json(findAllUsers().map(({ password, ...u }) => u)));
router.delete('/users/:id', authenticate, requireRole('admin'), (req, res) => { removeUser(req.params.id); res.json({ ok: true }); });

router.get('/services', authenticate, requireRole('admin'), (_req, res) => res.json(findAllServices()));
router.post('/services', authenticate, requireRole('admin'), (req, res) => res.status(201).json(createService(req.body || {})));
router.put('/services/:id', authenticate, requireRole('admin'), (req, res) => res.json(updateService(req.params.id, req.body || {})));
router.delete('/services/:id', authenticate, requireRole('admin'), (req, res) => { removeService(req.params.id); res.json({ ok: true }); });

router.get('/templates', authenticate, requireRole('admin'), (_req, res) => res.json(findAllTemplates()));
router.post('/templates', authenticate, requireRole('admin'), (req, res) => res.status(201).json(createTemplate(req.body || {})));
router.put('/templates/:id', authenticate, requireRole('admin'), (req, res) => res.json(updateTemplate(req.params.id, req.body || {})));
router.delete('/templates/:id', authenticate, requireRole('admin'), (req, res) => { removeTemplate(req.params.id); res.json({ ok: true }); });

module.exports = router;
