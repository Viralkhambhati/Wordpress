const db = require('../config/db');
const path = require('path');
const fs = require('fs');

const media = db.table('media');
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

function ensureDir() { if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true }); }

function create(data) { ensureDir(); return media.create(data); }
function findById(id) { return media.findById(id); }
function findByUser(userId) { return media.find({ userId }); }
function findAll() { return media.findAll(); }
function update(id, data) { return media.update(id, data); }
function remove(id) {
  const rec = media.findById(id);
  if (rec && rec.url) {
    const filePath = path.join(__dirname, '..', rec.url.replace(/^\//, ''));
    try { if (fs.existsSync(filePath)) fs.unlinkSync(filePath); } catch (e) {}
  }
  return media.delete(id);
}

module.exports = { create, findById, findByUser, findAll, update, remove, UPLOAD_DIR };
