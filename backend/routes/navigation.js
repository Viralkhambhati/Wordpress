const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { ownedWebsiteParam, ownedMenu } = require('../middleware/ownership');
const controller = require('../controller/navigationController');

router.get('/:websiteId/navigation', authenticate, ownedWebsiteParam, controller.list);
router.post('/:websiteId/navigation', authenticate, ownedWebsiteParam, controller.create);
router.get('/:websiteId/navigation/:menuId', authenticate, ownedWebsiteParam, ownedMenu, controller.get);
router.put('/:websiteId/navigation/:menuId', authenticate, ownedWebsiteParam, ownedMenu, controller.update);
router.post('/:websiteId/navigation/:menuId/default', authenticate, ownedWebsiteParam, ownedMenu, controller.setDefault);
router.delete('/:websiteId/navigation/:menuId', authenticate, ownedWebsiteParam, ownedMenu, controller.remove);
router.put('/:websiteId/navigation/:menuId/items', authenticate, ownedWebsiteParam, ownedMenu, controller.replaceItems);
router.post('/:websiteId/navigation/:menuId/items', authenticate, ownedWebsiteParam, ownedMenu, controller.addItem);
router.put('/:websiteId/navigation/:menuId/items/:itemId', authenticate, ownedWebsiteParam, ownedMenu, controller.updateItem);
router.delete('/:websiteId/navigation/:menuId/items/:itemId', authenticate, ownedWebsiteParam, ownedMenu, controller.removeItem);

module.exports = router;