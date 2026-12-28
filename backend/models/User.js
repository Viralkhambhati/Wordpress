const db = require('../config/db');

const users = db.table('users');

function create(user) { return users.create(user); }
function findByEmail(email) { return users.findOne({ email }); }
function findById(id) { return users.findById(id); }
function findAll() { return users.findAll(); }
function update(id, data) { return users.update(id, data); }
function remove(id) { return users.delete(id); }
function findByRole(role) { return users.find({ role }); }

module.exports = { create, findByEmail, findById, findAll, update, remove, findByRole };
