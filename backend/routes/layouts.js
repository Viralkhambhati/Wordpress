const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { ownedWebsiteParam, ownedLayoutRow } = require('../middleware/ownership');
const headers = require('../models/Header');
const footers = require('../models/Footer');
const controller = require('../controller/layoutController');

router.get('/:websiteId/layouts', authenticate, ownedWebsiteParam, controller.listAll);

router.get('/:websiteId/headers', authenticate, ownedWebsiteParam, controller.headers.list);
router.post('/:websiteId/headers', authenticate, ownedWebsiteParam, controller.headers.create);
router.put('/:websiteId/headers/:id', authenticate, ownedWebsiteParam, ownedLayoutRow(headers), controller.headers.update);
router.delete('/:websiteId/headers/:id', authenticate, ownedWebsiteParam, ownedLayoutRow(headers), controller.headers.remove);
router.post('/:websiteId/headers/:id/default', authenticate, ownedWebsiteParam, ownedLayoutRow(headers), controller.headers.setDefault);

router.get('/:websiteId/footers', authenticate, ownedWebsiteParam, controller.footers.list);
router.post('/:websiteId/footers', authenticate, ownedWebsiteParam, controller.footers.create);
router.put('/:websiteId/footers/:id', authenticate, ownedWebsiteParam, ownedLayoutRow(footers), controller.footers.update);
router.delete('/:websiteId/footers/:id', authenticate, ownedWebsiteParam, ownedLayoutRow(footers), controller.footers.remove);
router.post('/:websiteId/footers/:id/default', authenticate, ownedWebsiteParam, ownedLayoutRow(footers), controller.footers.setDefault);

module.exports = router;