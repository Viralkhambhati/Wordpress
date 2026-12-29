const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { uploadMedia } = require('../middleware/upload');
const controller = require('../controller/mediaController');

router.post('/', authenticate, uploadMedia.single('image'), controller.upload);
router.get('/', authenticate, controller.list);
router.get('/:id', authenticate, controller.get);
router.put('/:id', authenticate, controller.update);
router.delete('/:id', authenticate, controller.remove);

module.exports = router;