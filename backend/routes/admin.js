const express = require('express');
const router = express.Router();
const { authenticate, requireRole } = require('../middleware/auth');
const controller = require('../controller/adminController');

const admin = [authenticate, requireRole('admin')];

router.get('/stats', ...admin, controller.stats);
router.get('/users', ...admin, controller.listUsers);
router.delete('/users/:id', ...admin, controller.removeUser);
router.get('/subscribers', ...admin, controller.listSubscribers);
router.get('/messages', ...admin, controller.listMessages);
router.get('/services', ...admin, controller.listServices);
router.post('/services', ...admin, controller.createService);
router.put('/services/:id', ...admin, controller.updateService);
router.delete('/services/:id', ...admin, controller.removeService);
router.get('/templates', ...admin, controller.listTemplates);
router.post('/templates', ...admin, controller.createTemplate);
router.put('/templates/:id', ...admin, controller.updateTemplate);
router.delete('/templates/:id', ...admin, controller.removeTemplate);

module.exports = router;