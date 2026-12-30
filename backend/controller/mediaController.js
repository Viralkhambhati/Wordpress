const { create: createMedia, findById, findAll, update: updateMedia, remove: removeMedia } = require('../models/Media');
const { findById: findWebsiteById } = require('../models/Website');
const pages = require('../models/Page');
const headers = require('../models/Header');
const footers = require('../models/Footer');
const nav = require('../models/Navigation');
const imagekit = require('../config/imagekit');

function owns(user, resource) {
  return resource.userId === user.id || user.role === 'admin';
}

function loadOwnedWebsite(req, res, websiteId) {
  return findWebsiteById(websiteId).then((website) => {
    if (!website) { res.status(404).json({ error: 'Website not found' }); return null; }
    if (!owns(req.user, website)) { res.status(403).json({ error: 'Forbidden' }); return null; }
    return website;
  });
}

function loadOwnedMedia(req, res) {
  return findById(req.params.id).then((media) => {
    if (!media) { res.status(404).json({ error: 'Media not found' }); return null; }
    if (!owns(req.user, media)) { res.status(403).json({ error: 'Forbidden' }); return null; }
    return media;
  });
}

async function usedIn(media) {
  const url = media.url;
  const hits = [];
  const ps = await pages.findAll();
  for (const p of ps) {
    const hay = JSON.stringify({ layout: p.layout, header: p.header, footer: p.footer, globalStyles: p.globalStyles });
    if (hay.includes(url)) hits.push(`page "${p.title}"`);
  }
  const hs = await headers.findAll();
  for (const h of hs) { if (JSON.stringify(h.elements || {}).includes(url)) hits.push(`header "${h.name}"`); }
  const fs = await footers.findAll();
  for (const f of fs) { if (JSON.stringify(f.elements || {}).includes(url)) hits.push(`footer "${f.name}"`); }
  const its = await nav.findAllItems();
  for (const it of its) { if (it.url === url) hits.push('navigation'); }
  return hits;
}

async function upload(req, res) {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const isVideo = req.file.mimetype === 'video/mp4';
    const maxSize = isVideo ? 50 * 1024 * 1024 : 10 * 1024 * 1024;
    if (req.file.size > maxSize) {
      return res.status(400).json({ error: `File too large. Max ${isVideo ? '50 MB' : '10 MB'} for ${isVideo ? 'video' : 'images'}` });
    }

    let websiteId = req.body?.websiteId || req.query.websiteId || null;
    if (websiteId) {
      const website = await loadOwnedWebsite(req, res, websiteId);
      if (!website) return;
    }

    const file = new File([req.file.buffer], req.file.originalname, { type: req.file.mimetype });
    const uploadResponse = await imagekit.files.upload({
      file,
      fileName: req.file.originalname,
      folder: websiteId ? `wordpress/${websiteId}` : 'wordpress',
    });

    const media = await createMedia({
      userId: req.user.id,
      websiteId: websiteId || null,
      filename: uploadResponse.fileId,
      originalName: req.file.originalname,
      url: uploadResponse.url,
      fileId: uploadResponse.fileId,
      size: req.file.size,
      mimeType: req.file.mimetype,
      alt: '',
    });
    res.status(201).json(media.toJSON());
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

async function list(req, res) {
  const { websiteId, userId } = req.query;
  const me = req.user.role === 'admin' ? (userId || req.user.id) : req.user.id;
  const mine = (await findAll()).filter((m) => String(m.userId) === String(me));
  if (websiteId) {
    const website = await loadOwnedWebsite(req, res, websiteId);
    if (!website) return;
    return res.json(mine.filter((m) => String(m.websiteId) === String(websiteId)));
  }
  if (req.user.role !== 'admin' && userId && String(userId) !== String(req.user.id)) return res.status(403).json({ error: 'Forbidden' });
  res.json(mine.map((m) => m.toJSON()));
}

async function get(req, res) {
  const media = await loadOwnedMedia(req, res);
  if (!media) return;
  res.json(media.toJSON());
}

async function update(req, res) {
  const media = await loadOwnedMedia(req, res);
  if (!media) return;
  const { alt } = req.body || {};
  const updated = await updateMedia(media.id, { alt: alt !== undefined ? alt : media.alt });
  res.json(updated.toJSON());
}

async function remove(req, res) {
  const media = await loadOwnedMedia(req, res);
  if (!media) return;
  const hits = await usedIn(media);
  if (hits.length) return res.status(409).json({ error: `File is still used in: ${[...new Set(hits)].join(', ')}` });
  if (media.fileId) {
    try { await imagekit.files.delete(media.fileId); } catch (e) {}
  }
  await removeMedia(media.id);
  res.json({ ok: true });
}

module.exports = { upload, list, get, update, remove };
