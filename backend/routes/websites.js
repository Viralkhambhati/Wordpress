const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { ownedWebsite } = require('../middleware/ownership');
const { uploadWebsiteImage } = require('../middleware/upload');
const controller = require('../controller/websiteController');

router.post('/', authenticate, controller.create);
router.get('/', authenticate, controller.list);
router.get('/stats', authenticate, controller.stats);
router.get('/:id', authenticate, ownedWebsite, controller.get);
router.put('/:id', authenticate, ownedWebsite, controller.update);
router.delete('/:id', authenticate, ownedWebsite, controller.remove);
router.get('/:id/settings', authenticate, ownedWebsite, controller.settings);
router.put('/:id/settings', authenticate, ownedWebsite, controller.updateSettings);
router.get('/:id/global-styles', authenticate, ownedWebsite, controller.globalStyles);
router.put('/:id/global-styles', authenticate, ownedWebsite, controller.updateGlobalStyles);
router.post('/:id/logo', authenticate, ownedWebsite, uploadWebsiteImage.single('image'), controller.uploadLogo);
router.post('/:id/favicon', authenticate, ownedWebsite, uploadWebsiteImage.single('image'), controller.uploadFavicon);

module.exports = router;