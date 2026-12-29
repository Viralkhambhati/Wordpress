const { findById: findWebsiteById } = require('../models/Website');
const { findById: findPage, findByWebsiteAndSlug, getHomepage } = require('../models/Page');
const headers = require('../models/Header');
const footers = require('../models/Footer');
const nav = require('../models/Navigation');

function resolveLayout(row, inline) {
  if (row) return { elements: row.elements || [], responsive: row.responsive || {} };
  if (Array.isArray(inline)) return { elements: inline, responsive: {} };
  if (inline && Array.isArray(inline.elements)) return { elements: inline.elements, responsive: inline.responsive || {} };
  return null;
}

function build(website, page) {
  const header = page.hideHeader
    ? null
    : (page.headerId
      ? headers.findById(page.headerId)
      : resolveLayout(null, page.header) || headers.findDefault(website.id));
  const footer = page.hideFooter
    ? null
    : (page.footerId
      ? footers.findById(page.footerId)
      : resolveLayout(null, page.footer) || footers.findDefault(website.id));

  let menu = null;
  if (header) {
    const navEl = (header.elements || []).find((e) => e.type === 'nav' && e.props?.menuId);
    if (navEl) menu = nav.findMenuById(navEl.props.menuId);
  }
  menu = menu || nav.findDefault(website.id);

  const navigation = menu
    ? nav.itemsByMenu(menu.id)
        .filter((it) => {
          if (!it.pageId) return true;
          const p = findPage(it.pageId);
          return p && p.status === 'published';
        })
        .map((it) => ({ ...it, url: it.pageId ? `/${findPage(it.pageId).slug}` : it.url }))
    : [];

  return {
    website,
    page,
    settings: {
      name: website.name,
      logo: website.logo || null,
      favicon: website.favicon || null,
      description: website.description || '',
      url: website.url || '',
      globalStyles: website.globalStyles || {},
    },
    header: header ? { elements: header.elements || [], responsive: header.responsive || {} } : null,
    footer: footer ? { elements: footer.elements || [], responsive: footer.responsive || {} } : null,
    navigation,
  };
}

function previewHome(req, res) {
  const website = findWebsiteById(req.params.websiteId);
  if (!website) return res.status(404).json({ error: 'Website not found' });
  const page = getHomepage(website.id);
  if (!page) return res.status(404).json({ error: 'No homepage found' });
  res.json(build(website, page));
}

function previewSlug(req, res) {
  const website = findWebsiteById(req.params.websiteId);
  if (!website) return res.status(404).json({ error: 'Website not found' });
  const page = findByWebsiteAndSlug(website.id, req.params.slug);
  if (!page) return res.status(404).json({ error: 'Page not found' });
  res.json(build(website, page));
}

module.exports = { previewHome, previewSlug };