const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../config/pg');

const Template = sequelize.define('templates', {
  id: { 
    type: DataTypes.UUID, 
    primaryKey: true, 
    defaultValue: DataTypes.UUIDV4 
  },
  name: DataTypes.STRING,
  description: DataTypes.TEXT,
  elements: DataTypes.JSON,
}, { 
  timestamps: true, 
  underscored: false 
});

const Service = sequelize.define('services', {
  id: { 
    type: DataTypes.UUID, 
    primaryKey: true, 
    defaultValue: DataTypes.UUIDV4 
  },
  name: DataTypes.STRING,
  description: DataTypes.TEXT,
  price: DataTypes.STRING,
}, { 
  timestamps: true, 
  underscored: false 
});

async function createTemplate(data) { 
  return Template.create(data); 
}
async function findAllTemplates() { 
  return Template.findAll(); 
}
async function updateTemplate(id, data) { 
  await Template.update(data, { where: { id } }); 
  return Template.findByPk(id); 
}
async function removeTemplate(id) { 
  return Template.destroy({ where: { id } }); 
}

async function createService(data) { 
  return Service.create(data); 
}
async function findAllServices() { 
  return Service.findAll(); 
}
async function updateService(id, data) { 
  await Service.update(data, { where: { id } }); 
  return Service.findByPk(id); 
}
async function removeService(id) { 
  return Service.destroy({ where: { id } }); 
}

module.exports = { createTemplate, findAllTemplates, updateTemplate, removeTemplate, createService, findAllServices, updateService, removeService };
