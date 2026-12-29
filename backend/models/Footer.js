const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../config/pg');

const Footer = sequelize.define('footers', {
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


async function create(data) { 
  return Footer.create(data); 
}
async function findById(id) { 
  return Footer.findByPk(id); 
}
async function findByWebsite(websiteId) { 
  return Footer.findAll({ where: { websiteId } }); 
}
async function findDefault(websiteId) {
  const f = await Footer.findOne({ where: { websiteId, isDefault: true } });
  if (f) return f;
  const fs = await Footer.findAll({ where: { websiteId } });
  return fs[0] || null;
}
async function findAll() { 
  return Footer.findAll(); 
}
async function update(id, data) { 
  await Footer.update(data, { where: { id } }); 
  return Footer.findByPk(id); 
}
async function remove(id) { 
  return Footer.destroy({ where: { id } }); 
}
async function setDefault(websiteId, id) {
  await Footer.update({ isDefault: false }, { where: { websiteId } });
  if (id) return Footer.update({ isDefault: true }, { where: { id } });
}

module.exports = { create, findById, findByWebsite, findDefault, findAll, update, remove, setDefault };
