const db = require('../config/db');

const websites = db.table('websites');

function create(data) { return websites.create(data); }
function findById(id) { return websites.findById(id); }
function findByUser(userId) { return websites.find({ userId }); }
function findBySlug(slug) { return websites.findOne({ slug }); }
function findAll() { return websites.findAll(); }
function update(id, data) { return websites.update(id, data); }
function remove(id) { return websites.delete(id); }
function count() { return websites.findAll().length; }

module.exports = { create, findById, findByUser, findBySlug, findAll, update, remove, count };
