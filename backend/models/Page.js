const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../config/pg');

const Page = sequelize.define('pages', {
  id: { 
    type: DataTypes.UUID, 
    primaryKey: true, 
    defaultValue: DataTypes.UUIDV4 
  },
  websiteId: DataTypes.UUID,
  title: DataTypes.STRING,
  slug: DataTypes.STRING,
  status: { 
    type: DataTypes.STRING, 
    defaultValue: 'draft' 
  },
  isHomepage: { 
    type: DataTypes.BOOLEAN, 
    defaultValue: false 
  },
  seoTitle: DataTypes.STRING,
  seoDescription: DataTypes.TEXT,
  headerId: DataTypes.UUID,
  footerId: DataTypes.UUID,
  hideHeader: { 
    type: DataTypes.BOOLEAN, 
    defaultValue: false 
  },
  hideFooter: { 
    type: DataTypes.BOOLEAN, 
    defaultValue: false 
  },
  layout: DataTypes.JSON,
  header: DataTypes.JSON,
  footer: DataTypes.JSON,
  globalStyles: DataTypes.JSON,
}, { 
  timestamps: true, 
  underscored: false 
});

async function create(data) { return Page.create(data); }
async function findById(id) { return Page.findByPk(id); }
async function findByWebsite(websiteId) { return Page.findAll({ where: { websiteId } }); }
async function findBySlug(websiteId, slug) { return Page.findOne({ where: { websiteId, slug } }); }
async function findByWebsiteAndSlug(websiteId, slug) { return Page.findOne({ where: { websiteId, slug } }); }
async function findAll() { return Page.findAll(); }
async function update(id, data) { await Page.update(data, { where: { id } }); return Page.findByPk(id); }
async function remove(id) { return Page.destroy({ where: { id } }); }
async function setHomepage(websiteId, pageId) {
  await Page.update({ isHomepage: false }, { where: { websiteId } });
  await Page.update({ isHomepage: true }, { where: { id: pageId } });
}
async function getHomepage(websiteId) { return Page.findOne({ where: { websiteId, isHomepage: true } }); }

module.exports = { create, findById, findByWebsite, findBySlug, findByWebsiteAndSlug, findAll, update, remove, setHomepage, getHomepage };
