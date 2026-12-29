const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../config/pg');
const path = require('path');
const fs = require('fs');

const Media = sequelize.define('media', {
  id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
  userId: DataTypes.UUID,
  websiteId: DataTypes.UUID,
  filename: DataTypes.STRING,
  originalName: DataTypes.STRING,
  url: DataTypes.STRING,
  size: DataTypes.INTEGER,
  mimeType: DataTypes.STRING,
  alt: DataTypes.STRING,
}, { timestamps: true, underscored: false });

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

function ensureDir() { if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true }); }

async function create(data) { ensureDir(); return Media.create(data); }
async function findById(id) { return Media.findByPk(id); }
async function findByUser(userId) { return Media.findAll({ where: { userId } }); }
async function findAll() { return Media.findAll(); }
async function update(id, data) { await Media.update(data, { where: { id } }); return Media.findByPk(id); }
async function remove(id) {
  const rec = await Media.findByPk(id);
  if (rec && rec.url) {
    const filePath = path.join(__dirname, '..', rec.url.replace(/^\//, ''));
    try { if (fs.existsSync(filePath)) fs.unlinkSync(filePath); } catch (e) {}
  }
  return Media.destroy({ where: { id } });
}

module.exports = { create, findById, findByUser, findAll, update, remove, UPLOAD_DIR };
