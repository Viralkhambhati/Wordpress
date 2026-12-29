const { create: createPage, findByWebsite, findByWebsiteAndSlug, update: updatePage, remove: removePage, setHomepage } = require('../models/Page');
const { findById: findWebsiteById } = require('../models/Website');
const nav = require('../models/Navigation');

const slugify = (name) => String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'page';

function slugTaken(websiteId, slug, excludeId) {
  const p = findByWebsiteAndSlug(websiteId, slug);
  return p && String(p.id) !== String(excludeId);
}

function syncNavSlug(pageId, slug) {
  nav.findByPageId(pageId).forEach((it) => nav.updateItem(it.id, { url: `/${slug}` }));
}

function create(req, res) {
  try {
    const { websiteId, title } = req.body || {};
    if (!websiteId || !title) return res.status(400).json({ error: 'websiteId and title required' });

    const website = findWebsiteById(websiteId);
    if (!website || (website.userId !== req.user.id && req.user.role !== 'admin')) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const slug = slugify(req.body.slug || title);
    if (slugTaken(websiteId, slug)) return res.status(409).json({ error: 'A page with this slug already exists' });

    const page = createPage({
      websiteId,
      title,
      slug,
      status: req.body.status || 'draft',
      isHomepage: false,
      seoTitle: req.body.seoTitle || '',
      seoDescription: req.body.seoDescription || '',
      headerId: req.body.headerId || null,
      footerId: req.body.footerId || null,
      hideHeader: !!req.body.hideHeader,
      hideFooter: !!req.body.hideFooter,
      layout: req.body.layout || { elements: [] },
      header: req.body.header || null,
      footer: req.body.footer || null,
      globalStyles: req.body.globalStyles || {},
    });
    res.status(201).json(page);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

function list(req, res) {
  const { websiteId } = req.query;
  if (!websiteId) return res.status(400).json({ error: 'websiteId required' });

  const website = findWebsiteById(websiteId);
  if (!website || (website.userId !== req.user.id && req.user.role !== 'admin')) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  res.json(findByWebsite(websiteId));
}

function get(req, res) {
  res.json(req.page);
}

function update(req, res) {
  try {
    const { title, slug, status, layout, header, footer, globalStyles, isHomepage, seoTitle, seoDescription, headerId, footerId, hideHeader, hideFooter } = req.body || {};
    const data = {};
    if (title !== undefined) data.title = title;
    if (slug !== undefined) {
      const next = slugify(slug);
      if (slugTaken(req.page.websiteId, next, req.page.id)) return res.status(409).json({ error: 'A page with this slug already exists' });
      data.slug = next;
    }
    if (status !== undefined) data.status = status;
    if (layout !== undefined) data.layout = layout;
    if (header !== undefined) data.header = header;
    if (footer !== undefined) data.footer = footer;
    if (globalStyles !== undefined) data.globalStyles = globalStyles;
    if (seoTitle !== undefined) data.seoTitle = seoTitle;
    if (seoDescription !== undefined) data.seoDescription = seoDescription;
    if (headerId !== undefined) data.headerId = headerId;
    if (footerId !== undefined) data.footerId = footerId;
    if (hideHeader !== undefined) data.hideHeader = !!hideHeader;
    if (hideFooter !== undefined) data.hideFooter = !!hideFooter;
    if (isHomepage !== undefined) {
      if (isHomepage) setHomepage(req.page.websiteId, req.page.id);
      else data.isHomepage = false;
    }
    const updated = updatePage(req.page.id, data);
    if (data.slug && data.slug !== req.page.slug) syncNavSlug(updated.id, data.slug);
    res.json(updated);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

function duplicate(req, res) {
  const src = req.page;
  const base = `${src.slug}-copy`;
  let slug = base;
  let n = 2;
  while (slugTaken(src.websiteId, slug)) slug = `${base}-${n++}`;
  const page = createPage({
    websiteId: src.websiteId,
    title: `${src.title} (copy)`,
    slug,
    status: 'draft',
    isHomepage: false,
    seoTitle: src.seoTitle || '',
    seoDescription: src.seoDescription || '',
    headerId: src.headerId || null,
    footerId: src.footerId || null,
    hideHeader: !!src.hideHeader,
    hideFooter: !!src.hideFooter,
    layout: src.layout || { elements: [] },
    header: src.header || null,
    footer: src.footer || null,
    globalStyles: src.globalStyles || {},
  });
  res.status(201).json(page);
}

function remove(req, res) {
  removePage(req.page.id);
  res.json({ ok: true });
}

module.exports = { create, list, get, update, duplicate, remove };