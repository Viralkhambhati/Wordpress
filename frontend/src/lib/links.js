export const pageOf = (pages, item) => (item?.pageId
  ? pages.find((p) => p.id === item.pageId)
  : pages.find((p) => item?.url === `/${p.slug}` || (item?.url === '/' && p.isHomepage)));

export const toPage = (page) => ({ pageId: page?.id || '', url: page ? `/${page.slug}` : '' });
