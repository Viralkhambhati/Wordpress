const users = require('../models/User');
const websites = require('../models/Website');
const pages = require('../models/Page');
const media = require('../models/Media');
const adminModels = require('../models/Admin');

function stats(req, res) {
  res.json({
    users: users.findAll().length,
    websites: websites.findAll().length,
    pages: pages.findAll().length,
    media: media.findAll().length,
  });
}

function listUsers(req, res) {
  res.json(users.findAll().map(({ password, ...u }) => u));
}

function removeUser(req, res) {
  users.remove(req.params.id);
  res.json({ ok: true });
}

function listServices(req, res) {
  res.json(adminModels.findAllServices());
}

function createService(req, res) {
  res.status(201).json(adminModels.createService(req.body || {}));
}

function updateService(req, res) {
  res.json(adminModels.updateService(req.params.id, req.body || {}));
}

function removeService(req, res) {
  adminModels.removeService(req.params.id);
  res.json({ ok: true });
}

function listTemplates(req, res) {
  res.json(adminModels.findAllTemplates());
}

function createTemplate(req, res) {
  res.status(201).json(adminModels.createTemplate(req.body || {}));
}

function updateTemplate(req, res) {
  res.json(adminModels.updateTemplate(req.params.id, req.body || {}));
}

function removeTemplate(req, res) {
  adminModels.removeTemplate(req.params.id);
  res.json({ ok: true });
}

module.exports = {
  stats, listUsers, removeUser,
  listServices, createService, updateService, removeService,
  listTemplates, createTemplate, updateTemplate, removeTemplate,
};