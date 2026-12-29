const { create: createMedia, findById, findAll, update: updateMedia, remove: removeMedia } = require('../models/Media');
const { findById: findWebsiteById } = require('../models/Website');
const pages = require('../models/Page');
const headers = require('../models/Header');
const footers = require('../models/Footer');
const nav = require('../models/Navigation');

function owns(user, resource) {
  return resource.userId === user.id || user.role === 'admin';
}

function loadOwnedWebsite(req, res, websiteId) {
  const website = findWebsiteById(websiteId);
  if (!website) {
    res.status(404).json({ error: 'Website not found' });
    return null;
  }
  if (!owns(req.user, website)) {
    res.status(403).json({ error: 'Forbidden' });
    return null;
  }
  return website;
}

function loadOwnedMedia(req, res) {
  const media = findById(req.params.id);
  if (!media) {
    res.status(404).json({ error: 'Media not found' });
    return null;
  }
  if (!owns(req.user, media)) {
    res.status(403).json({ error: 'Forbidden' });
    return null;
  }
  return media;
}

function usedIn(media) {
  const url = media.url;
  const hits = [];
  pages.findAll().forEach((p) => {
    const hay = JSON.stringify({ layout: p.layout, header: p.header, footer: p.footer, globalStyles: p.globalStyles });
    if (hay.includes(url)) hits.push(`page "${p.title}"`);
  });
  headers.findAll().forEach((h) => { if (JSON.stringify(h.elements || {}).includes(url)) hits.push(`header "${h.name}"`); });
  footers.findAll().forEach((f) => { if (JSON.stringify(f.elements || {}).includes(url)) hits.push(`footer "${f.name}"`); });
  nav.findAllItems().forEach((it) => { if (it.url === url) hits.push('navigation'); });
  return hits;
}

function upload(req, res) {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
    let websiteId = req.body?.websiteId || req.query.websiteId || null;
    if (websiteId) {
      const website = loadOwnedWebsite(req, res, websiteId);
      if (!website) return;
    }
    const media = createMedia({
      userId: req.user.id,
      websiteId: websiteId || null,
      filename: req.file.filename,
      originalName: req.file.originalname,
      url: `/uploads/${req.file.filename}`,
      size: req.file.size,
      mimeType: req.file.mimetype,
      alt: '',
    });
    res.status(201).json(media);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

function list(req, res) {
  const { websiteId, userId } = req.query;
  const me = req.user.role === 'admin' ? (userId || req.user.id) : req.user.id;
  const mine = findAll().filter((m) => String(m.userId) === String(me));
  if (websiteId) {
    const website = loadOwnedWebsite(req, res, websiteId);
    if (!website) return;
    return res.json(mine.filter((m) => String(m.websiteId) === String(websiteId)));
  }
  if (req.user.role !== 'admin' && userId && String(userId) !== String(req.user.id)) return res.status(403).json({ error: 'Forbidden' });
  res.json(mine);
}

function get(req, res) {
  const media = loadOwnedMedia(req, res);
  if (!media) return;
  res.json(media);
}

function update(req, res) {
  const media = loadOwnedMedia(req, res);
  if (!media) return;
  const { alt } = req.body || {};
  const updated = updateMedia(media.id, { alt: alt !== undefined ? alt : media.alt });
  res.json(updated);
}

function remove(req, res) {
  const media = loadOwnedMedia(req, res);
  if (!media) return;
  const hits = usedIn(media);
  if (hits.length) return res.status(409).json({ error: `Image is still used in: ${[...new Set(hits)].join(', ')}` });
  removeMedia(media.id);
  res.json({ ok: true });
}

module.exports = { upload, list, get, update, remove };