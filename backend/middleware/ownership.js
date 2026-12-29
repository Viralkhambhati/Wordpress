const { findById: findWebsiteById } = require('../models/Website');
const { findById: findPageById } = require('../models/Page');
const { findById: findMenuById } = require('../models/Navigation');

function owns(user, website) {
  return website.userId === user.id || user.role === 'admin';
}

async function ownedWebsite(req, res, next) {
  const website = await findWebsiteById(req.params.id);
  if (!website) return res.status(404).json({ error: 'Website not found' });
  if (!owns(req.user, website)) return res.status(403).json({ error: 'Forbidden' });
  req.website = website;
  next();
}

async function ownedWebsiteParam(req, res, next) {
  const website = await findWebsiteById(req.params.websiteId);
  if (!website) return res.status(404).json({ error: 'Website not found' });
  if (!owns(req.user, website)) return res.status(403).json({ error: 'Forbidden' });
  req.website = website;
  next();
}

async function ownedPage(req, res, next) {
  const page = await findPageById(req.params.id);
  if (!page) return res.status(404).json({ error: 'Page not found' });
  const website = await findWebsiteById(page.websiteId);
  if (!website || !owns(req.user, website)) return res.status(403).json({ error: 'Forbidden' });
  req.page = page;
  req.website = website;
  next();
}

async function ownedMenu(req, res, next) {
  const menu = await findMenuById(req.params.menuId);
  if (!menu || menu.websiteId !== req.website.id) return res.status(404).json({ error: 'Menu not found' });
  req.menu = menu;
  next();
}

function ownedLayoutRow(model) {
  return async (req, res, next) => {
    const row = await model.findById(req.params.id);
    if (!row || row.websiteId !== req.website.id) return res.status(404).json({ error: 'Not found' });
    req.row = row;
    next();
  };
}

module.exports = { ownedWebsite, ownedWebsiteParam, ownedPage, ownedMenu, ownedLayoutRow };
