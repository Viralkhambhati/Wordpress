const db = require('../config/db');

const menus = db.table('nav_menus');
const items = db.table('nav_items');

function createMenu(data) { return menus.create(data); }
function findMenuById(id) { return menus.findById(id); }
function findByWebsite(websiteId) { return menus.find({ websiteId }); }
function findDefault(websiteId) { return menus.findOne({ websiteId, isDefault: true }) || menus.find({ websiteId })[0] || null; }
function updateMenu(id, data) { return menus.update(id, data); }
function removeMenu(id) {
  items.find({ menuId: id }).forEach((i) => items.delete(i.id));
  return menus.delete(id);
}
function setDefault(websiteId, menuId) {
  menus.find({ websiteId }).forEach((m) => menus.update(m.id, { isDefault: m.id == menuId }));
  if (menuId) menus.update(menuId, { isDefault: true });
}

function itemsByMenu(menuId) {
  return items.find({ menuId }).sort((a, b) => (a.order || 0) - (b.order || 0));
}
function findItemById(id) { return items.findById(id); }
function createItem(data) { return items.create(data); }
function updateItem(id, data) { return items.update(id, data); }
function removeItem(id) { return items.delete(id); }
function removeItemsByMenu(menuId) { items.find({ menuId }).forEach((i) => items.delete(i.id)); }
function replaceItems(menuId, list) {
  removeItemsByMenu(menuId);
  return (list || []).map((it, i) => items.create({
    menuId,
    label: it.label || '',
    url: it.url || '',
    pageId: it.pageId || null,
    parentId: it.parentId || null,
    target: it.target || '_self',
    order: it.order !== undefined ? it.order : i,
  }));
}
function findByPageId(pageId) { return items.find({ pageId }); }
function findAllItems() { return items.findAll(); }

module.exports = {
  createMenu, findMenuById, findByWebsite, findDefault, updateMenu, removeMenu, setDefault,
  itemsByMenu, findItemById, createItem, updateItem, removeItem, replaceItems, findByPageId, findAllItems,
};