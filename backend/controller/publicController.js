const { findById: findWebsiteById } = require('../models/Website');
const { findById: findPage, findByWebsiteAndSlug, getHomepage } = require('../models/Page');
const headers = require('../models/Header');
const footers = require('../models/Footer');
const nav = require('../models/Navigation');

function resolveLayout(row, inline) {
  if (row) return { elements: row.elements || [], responsive: row.responsive || {} };
  if (Array.isArray(inline) && inline.length) return { elements: inline, responsive: {} };
  if (inline?.elements?.length) return { elements: inline.elements, responsive: inline.responsive || {} };
  return null;
}

async function build(website, page) {
  const header = page.hideHeader
    ? null
    : (page.headerId
      ? await headers.findById(page.headerId)
      : resolveLayout(null, page.header) || await headers.findDefault(website.id));
  const footer = page.hideFooter
    ? null
    : (page.footerId
      ? await footers.findById(page.footerId)
      : resolveLayout(null, page.footer) || await footers.findDefault(website.id));

  let menu = null;
  if (header) {
    const h = header.toJSON ? header.toJSON() : header;
    const navEl = (h.elements || []).find((e) => e.type === 'nav' && e.props?.menuId);
    if (navEl) menu = await nav.findMenuById(navEl.props.menuId);
  }
  menu = menu || await nav.findDefault(website.id);

  let navigation = [];
  if (menu) {
    const m = menu.toJSON();
    const items = await nav.itemsByMenu(m.id);
    navigation = [];
    for (const it of items) {
      const p = it.pageId ? await findPage(it.pageId) : null;
      if (!p || p.status !== 'published') {
        if (!it.pageId) navigation.push(it.toJSON());
        continue;
      }
      navigation.push({ ...it.toJSON(), url: `/${p.slug}` });
    }
  }

  const w = website.toJSON();
  const pg = page.toJSON();
  return {
    website: w,
    page: pg,
    settings: {
      name: w.name,
      logo: w.logo || null,
      favicon: w.favicon || null,
      description: w.description || '',
      url: w.url || '',
      globalStyles: w.globalStyles || {},
    },
    header: header ? { elements: header.elements || [], responsive: header.responsive || {} } : null,
    footer: footer ? { elements: footer.elements || [], responsive: footer.responsive || {} } : null,
    navigation,
  };
}

async function previewHome(req, res) {
  const website = await findWebsiteById(req.params.websiteId);
  if (!website) return res.status(404).json({ error: 'Website not found' });
  const page = await getHomepage(website.id);
  if (!page) return res.status(404).json({ error: 'No homepage found' });
  res.json(await build(website, page));
}

async function previewSlug(req, res) {
  const website = await findWebsiteById(req.params.websiteId);
  if (!website) return res.status(404).json({ error: 'Website not found' });
  const page = await findByWebsiteAndSlug(website.id, req.params.slug);
  if (!page) return res.status(404).json({ error: 'Page not found' });
  res.json(await build(website, page));
}

module.exports = { previewHome, previewSlug };
