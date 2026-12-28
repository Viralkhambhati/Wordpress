const db = require('../config/db');

const pages = db.table('pages');

function create(data) { return pages.create(data); }
function findById(id) { return pages.findById(id); }
function findByWebsite(websiteId) { return pages.find({ websiteId }); }
function findBySlug(websiteId, slug) { return pages.findOne({ websiteId, slug }); }
function findByWebsiteAndSlug(websiteId, slug) { return pages.findOne({ websiteId, slug }); }
function findAll() { return pages.findAll(); }
function update(id, data) { return pages.update(id, data); }
function remove(id) { return pages.delete(id); }
function setHomepage(websiteId, pageId) {
  const all = pages.find({ websiteId });
  all.forEach((p) => pages.update(p.id, { isHomepage: p.id == pageId }));
  return pages.update(pageId, { isHomepage: true });
}
function getHomepage(websiteId) { return pages.findOne({ websiteId, isHomepage: true }); }

module.exports = { create, findById, findByWebsite, findBySlug, findByWebsiteAndSlug, findAll, update, remove, setHomepage, getHomepage };
