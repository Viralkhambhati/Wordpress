const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../config/pg');

const Header = sequelize.define('headers', {
  id: { 
    type: DataTypes.UUID, 
    primaryKey: true, 
    defaultValue: DataTypes.UUIDV4 
  },
  websiteId: DataTypes.UUID,
  name: DataTypes.STRING,
  elements: DataTypes.JSON,
  isDefault: { 
    type: DataTypes.BOOLEAN, 
    defaultValue: false 
  },
}, { 
  timestamps: true, 
  underscored: false 
});

async function create(data) { return Header.create(data); }
async function findById(id) { return Header.findByPk(id); }
async function findByWebsite(websiteId) { return Header.findAll({ where: { websiteId } }); }
async function findDefault(websiteId) {
  const h = await Header.findOne({ where: { websiteId, isDefault: true } });
  if (h) return h;
  const hs = await Header.findAll({ where: { websiteId } });
  return hs[0] || null;
}
async function findAll() { return Header.findAll(); }
async function update(id, data) { await Header.update(data, { where: { id } }); return Header.findByPk(id); }
async function remove(id) { return Header.destroy({ where: { id } }); }
async function setDefault(websiteId, id) {
  await Header.update({ isDefault: false }, { where: { websiteId } });
  if (id) return Header.update({ isDefault: true }, { where: { id } });
}

module.exports = { create, findById, findByWebsite, findDefault, findAll, update, remove, setDefault };
