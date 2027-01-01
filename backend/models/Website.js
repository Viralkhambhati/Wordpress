const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../config/pg');

const Website = sequelize.define('websites', {
  id: { 
    type: DataTypes.UUID, 
    primaryKey: true, 
    defaultValue: DataTypes.UUIDV4 
  },
  userId: DataTypes.UUID,
  name: DataTypes.STRING,
  slug: { 
    type: DataTypes.STRING, 
    unique: true 
  },
  status: { 
    type: DataTypes.STRING, 
    defaultValue: 'draft' 
  },
  globalStyles: DataTypes.JSON,
  publishMode: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'path'
  },
  description: DataTypes.TEXT,
  url: DataTypes.STRING,
  logo: DataTypes.STRING,
  favicon: DataTypes.STRING,
  defaultHeaderId: DataTypes.UUID,
  defaultFooterId: DataTypes.UUID,
  defaultNavId: DataTypes.UUID,
}, { 
  timestamps: true, 
  underscored: false 
});

async function create(data) { return Website.create(data); }
async function findById(id) { return Website.findByPk(id); }
async function findByUser(userId) { return Website.findAll({ where: { userId } }); }
async function findBySlug(slug) { return Website.findOne({ where: { slug } }); }
async function findAll() { return Website.findAll(); }
async function update(id, data) { await Website.update(data, { where: { id } }); return Website.findByPk(id); }
async function remove(id) { return Website.destroy({ where: { id } }); }
async function count() { return Website.count(); }

module.exports = { create, findById, findByUser, findBySlug, findAll, update, remove, count };
