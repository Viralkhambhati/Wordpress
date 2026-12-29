const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { ownedPage } = require('../middleware/ownership');
const controller = require('../controller/pageController');

router.post('/', authenticate, controller.create);
router.get('/', authenticate, controller.list);
router.get('/:id', authenticate, ownedPage, controller.get);
router.put('/:id', authenticate, ownedPage, controller.update);
router.post('/:id/duplicate', authenticate, ownedPage, controller.duplicate);
router.delete('/:id', authenticate, ownedPage, controller.remove);

module.exports = router;