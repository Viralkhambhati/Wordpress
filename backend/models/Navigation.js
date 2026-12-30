const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../config/pg');

const NavMenu = sequelize.define('nav_menus', {
  id: { 
    type: DataTypes.UUID, 
    primaryKey: true, 
    defaultValue: DataTypes.UUIDV4 
  },
  websiteId: DataTypes.UUID,
  name: DataTypes.STRING,
  location: DataTypes.STRING,
  isDefault: { 
    type: DataTypes.BOOLEAN, 
    defaultValue: false },
}, { 
  timestamps: true, 
  underscored: false 
});

const NavItem = sequelize.define('nav_items', {
  id: { 
    type: DataTypes.UUID, 
    primaryKey: true, 
    defaultValue: DataTypes.UUIDV4 
  },
  menuId: DataTypes.UUID,
  label: DataTypes.STRING,
  url: DataTypes.STRING,
  pageId: DataTypes.UUID,
  parentId: DataTypes.UUID,
  target: { 
    type: DataTypes.STRING, 
    defaultValue: '_self' 
  },
  order: { 
    type: DataTypes.INTEGER, 
    defaultValue: 0 
  },
}, { 
  timestamps: true, 
  underscored: false 
});

async function createMenu(data) { return NavMenu.create(data); }
async function findMenuById(id) { return NavMenu.findByPk(id); }
async function findByWebsite(websiteId) { return NavMenu.findAll({ where: { websiteId } }); }
async function findDefault(websiteId) {
  const m = await NavMenu.findOne({ where: { websiteId, isDefault: true } });
  if (m) return m;
  const ms = await NavMenu.findAll({ where: { websiteId } });
  return ms[0] || null;
}
async function updateMenu(id, data) { return NavMenu.update(data, { where: { id } }); }
async function removeMenu(id) {
  await NavItem.destroy({ where: { menuId: id } });
  return NavMenu.destroy({ where: { id } });
}
async function setDefault(websiteId, menuId) {
  await NavMenu.update({ isDefault: false }, { where: { websiteId } });
  if (menuId) return NavMenu.update({ isDefault: true }, { where: { id: menuId } });
}

async function itemsByMenu(menuId) {
  return NavItem.findAll({ where: { menuId }, order: [['order', 'ASC']] });
}
async function findItemById(id) { return NavItem.findByPk(id); }
async function createItem(data) { return NavItem.create(data); }
async function updateItem(id, data) { return NavItem.update(data, { where: { id } }); }
async function removeItem(id) { return NavItem.destroy({ where: { id } }); }
async function removeItemsByMenu(menuId) { return NavItem.destroy({ where: { menuId } }); }
async function replaceItems(menuId, list) {
  await removeItemsByMenu(menuId);
  return Promise.all((list || []).map((it, i) => NavItem.create({
    menuId,
    label: it.label || '',
    url: it.url || '',
    pageId: it.pageId || null,
    parentId: it.parentId || null,
    target: it.target || '_self',
    order: it.order !== undefined ? it.order : i,
  })));
}
async function findByPageId(pageId) { return NavItem.findAll({ where: { pageId } }); }
async function findAllItems() { return NavItem.findAll(); }

module.exports = {
  createMenu, findMenuById, findByWebsite, findDefault, updateMenu, removeMenu, setDefault,
  itemsByMenu, findItemById, createItem, updateItem, removeItem, replaceItems, findByPageId, findAllItems,
};
