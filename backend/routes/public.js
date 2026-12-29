const express = require('express');
const router = express.Router();
const controller = require('../controller/publicController');

router.get('/preview/:websiteId', controller.previewHome);
router.get('/preview/:websiteId/:slug', controller.previewSlug);

module.exports = router;