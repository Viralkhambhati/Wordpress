const db = require('../config/db');

const templates = db.table('templates');
const services = db.table('services');

function createTemplate(data) { return templates.create(data); }
function findAllTemplates() { return templates.findAll(); }
function updateTemplate(id, data) { return templates.update(id, data); }
function removeTemplate(id) { return templates.delete(id); }

function createService(data) { return services.create(data); }
function findAllServices() { return services.findAll(); }
function updateService(id, data) { return services.update(id, data); }
function removeService(id) { return services.delete(id); }

module.exports = { createTemplate, findAllTemplates, updateTemplate, removeTemplate, createService, findAllServices, updateService, removeService };
