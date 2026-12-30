const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../config/pg');

const Media = sequelize.define('media', {
  id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
  userId: DataTypes.UUID,
  websiteId: DataTypes.UUID,
  filename: DataTypes.STRING,
  originalName: DataTypes.STRING,
  url: DataTypes.STRING,
  fileId: DataTypes.STRING,
  size: DataTypes.INTEGER,
  mimeType: DataTypes.STRING,
  alt: DataTypes.STRING,
}, { timestamps: true, underscored: false });

async function create(data) { return Media.create(data); }
async function findById(id) { return Media.findByPk(id); }
async function findByUser(userId) { return Media.findAll({ where: { userId } }); }
async function findAll() { return Media.findAll(); }
async function update(id, data) { await Media.update(data, { where: { id } }); return Media.findByPk(id); }
async function remove(id) {
  const rec = await Media.findByPk(id);
  return Media.destroy({ where: { id } });
}

module.exports = { create, findById, findByUser, findAll, update, remove, UPLOAD_DIR: null };
