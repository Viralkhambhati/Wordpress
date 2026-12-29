const { findById: findPage } = require('../models/Page');
const nav = require('../models/Navigation');

function pageUrl(pageId) {
  const p = pageId ? findPage(pageId) : null;
  return p ? `/${p.slug}` : '';
}

function withItems(menu) {
  return {
    ...menu,
    items: nav.itemsByMenu(menu.id).map((it) => {
      const p = it.pageId ? findPage(it.pageId) : null;
      return {
        ...it,
        url: it.pageId ? (p ? `/${p.slug}` : '') : it.url,
        page: p ? { id: p.id, title: p.title, slug: p.slug, status: p.status } : null,
      };
    }),
  };
}

function normalizeItem(it, fallbackOrder = 0) {
  const p = it.pageId ? findPage(it.pageId) : null;
  return {
    label: it.label || (p ? p.title : ''),
    url: it.pageId ? pageUrl(it.pageId) : it.url || '',
    pageId: it.pageId || null,
    parentId: it.parentId || null,
    target: it.target || '_self',
    order: it.order !== undefined ? it.order : fallbackOrder,
  };
}

function list(req, res) {
  res.json(nav.findByWebsite(req.website.id).map(withItems));
}

function create(req, res) {
  const { name = 'Menu', location = 'header', items = [] } = req.body || {};
  const existing = nav.findByWebsite(req.website.id);
  const menu = nav.createMenu({
    websiteId: req.website.id,
    name,
    location,
    isDefault: existing.length === 0,
  });
  if (items.length) nav.replaceItems(menu.id, items.map((it, i) => normalizeItem(it, i)));
  if (existing.length === 0) nav.setDefault(req.website.id, menu.id);
  res.status(201).json(withItems(menu));
}

function get(req, res) {
  res.json(withItems(req.menu));
}

function update(req, res) {
  const { name, location, isDefault } = req.body || {};
  const data = {};
  if (name !== undefined) data.name = name;
  if (location !== undefined) data.location = location;
  if (isDefault !== undefined) data.isDefault = !!isDefault;
  const updated = nav.updateMenu(req.menu.id, data);
  if (isDefault) nav.setDefault(req.website.id, req.menu.id);
  res.json(withItems(updated));
}

function setDefault(req, res) {
  nav.setDefault(req.website.id, req.menu.id);
  res.json(withItems(req.menu));
}

function remove(req, res) {
  nav.removeMenu(req.menu.id);
  res.json({ ok: true });
}

function replaceItems(req, res) {
  const items = Array.isArray(req.body?.items) ? req.body.items : [];
  nav.replaceItems(req.menu.id, items.map((it, i) => normalizeItem(it, i)));
  res.json(withItems(nav.findMenuById(req.menu.id)));
}

function addItem(req, res) {
  const items = nav.itemsByMenu(req.menu.id);
  const order = items.length ? items[items.length - 1].order + 1 : 0;
  nav.createItem({ menuId: req.menu.id, ...normalizeItem(req.body || {}, order) });
  res.status(201).json(withItems(nav.findMenuById(req.menu.id)));
}

function updateItem(req, res) {
  const item = nav.findItemById(req.params.itemId);
  if (!item || item.menuId !== req.menu.id) return res.status(404).json({ error: 'Item not found' });
  nav.updateItem(item.id, normalizeItem({ ...item, ...req.body }, item.order));
  res.json(withItems(nav.findMenuById(req.menu.id)));
}

function removeItem(req, res) {
  const item = nav.findItemById(req.params.itemId);
  if (!item || item.menuId !== req.menu.id) return res.status(404).json({ error: 'Item not found' });
  nav.removeItem(item.id);
  res.json({ ok: true });
}

module.exports = { list, create, get, update, setDefault, remove, replaceItems, addItem, updateItem, removeItem };