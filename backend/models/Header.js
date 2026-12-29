const db = require('../config/db');

const rows = db.table('headers');

function create(data) { return rows.create(data); }
function findById(id) { return rows.findById(id); }
function findByWebsite(websiteId) { return rows.find({ websiteId }); }
function findDefault(websiteId) { return rows.findOne({ websiteId, isDefault: true }) || rows.find({ websiteId })[0] || null; }
function findAll() { return rows.findAll(); }
function update(id, data) { return rows.update(id, data); }
function remove(id) { return rows.delete(id); }
function setDefault(websiteId, id) {
  rows.find({ websiteId }).forEach((h) => rows.update(h.id, { isDefault: h.id == id }));
  if (id) rows.update(id, { isDefault: true });
}

module.exports = { create, findById, findByWebsite, findDefault, findAll, update, remove, setDefault };