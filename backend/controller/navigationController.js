const { findById: findPage } = require('../models/Page');
const nav = require('../models/Navigation');

async function pageUrl(pageId) {
  const p = pageId ? await findPage(pageId) : null;
  return p ? `/${p.slug}` : '';
}

async function withItems(menu) {
  const m = menu.toJSON();
  const items = await nav.itemsByMenu(m.id);
  return {
    ...m,
    items: await Promise.all(items.map(async (it) => {
      const p = it.pageId ? await findPage(it.pageId) : null;
      return {
        ...it.toJSON(),
        url: it.pageId ? (p ? `/${p.slug}` : '') : it.url,
        page: p ? { id: p.id, title: p.title, slug: p.slug, status: p.status } : null,
      };
    })),
  };
}

async function normalizeItem(it, fallbackOrder = 0) {
  const p = it.pageId ? await findPage(it.pageId) : null;
  return {
    label: it.label || (p ? p.title : ''),
    url: it.pageId ? await pageUrl(it.pageId) : it.url || '',
    pageId: it.pageId || null,
    parentId: it.parentId || null,
    target: it.target || '_self',
    order: it.order !== undefined ? it.order : fallbackOrder,
  };
}

async function list(req, res) {
  const menus = await nav.findByWebsite(req.website.id);
  res.json(await Promise.all(menus.map(withItems)));
}

async function create(req, res) {
  const { name = 'Menu', location = 'header', items = [] } = req.body || {};
  const existing = await nav.findByWebsite(req.website.id);
  const menu = await nav.createMenu({
    websiteId: req.website.id,
    name,
    location,
    isDefault: existing.length === 0,
  });
  if (items.length) await nav.replaceItems(menu.id, await Promise.all(items.map((it, i) => normalizeItem(it, i))));
  if (existing.length === 0) await nav.setDefault(req.website.id, menu.id);
  res.status(201).json(await withItems(menu));
}

async function get(req, res) {
  res.json(await withItems(req.menu));
}

async function update(req, res) {
  const { name, location, isDefault } = req.body || {};
  const data = {};
  if (name !== undefined) data.name = name;
  if (location !== undefined) data.location = location;
  if (isDefault !== undefined) data.isDefault = !!isDefault;
  await nav.updateMenu(req.menu.id, data);
  if (isDefault) await nav.setDefault(req.website.id, req.menu.id);
  res.json(await withItems(req.menu));
}

async function setDefault(req, res) {
  await nav.setDefault(req.website.id, req.menu.id);
  res.json(await withItems(req.menu));
}

async function remove(req, res) {
  await nav.removeMenu(req.menu.id);
  res.json({ ok: true });
}

async function replaceItems(req, res) {
  const items = Array.isArray(req.body?.items) ? req.body.items : [];
  await nav.replaceItems(req.menu.id, await Promise.all(items.map((it, i) => normalizeItem(it, i))));
  res.json(await withItems(await nav.findMenuById(req.menu.id)));
}

async function addItem(req, res) {
  const items = await nav.itemsByMenu(req.menu.id);
  const order = items.length ? items[items.length - 1].order + 1 : 0;
  await nav.createItem({ menuId: req.menu.id, ...await normalizeItem(req.body || {}, order) });
  res.status(201).json(await withItems(await nav.findMenuById(req.menu.id)));
}

async function updateItem(req, res) {
  const item = await nav.findItemById(req.params.itemId);
  if (!item || item.menuId !== req.menu.id) return res.status(404).json({ error: 'Item not found' });
  await nav.updateItem(item.id, await normalizeItem({ ...item.toJSON(), ...req.body }, item.order));
  res.json(await withItems(await nav.findMenuById(req.menu.id)));
}

async function removeItem(req, res) {
  const item = await nav.findItemById(req.params.itemId);
  if (!item || item.menuId !== req.menu.id) return res.status(404).json({ error: 'Item not found' });
  await nav.removeItem(item.id);
  res.json({ ok: true });
}

module.exports = { list, create, get, update, setDefault, remove, replaceItems, addItem, updateItem, removeItem };
